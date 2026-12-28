#!/bin/sh
set -u
umask 077
package=iCloudPhotosBackup
qpkg_conf=/etc/config/qpkg.conf
install_dir="$(/sbin/getcfg "$package" Install_Path -f "$qpkg_conf")"
[ -n "$install_dir" ] && [ -d "$install_dir" ] || exit 1
export IPB_QNAP=1
export IPB_DATA=/etc/config/iCloudPhotosBackup
export IPB_PORT_BRIDGE="$install_dir/bin/worker-port.so"
export IPB_ARCHIVE_PERMISSIONS="$install_dir/bin/archive-permissions"
export IPB_ENGINE="$install_dir/bin/icloudpd"
export TZ=Europe/Berlin
node="$install_dir/bin/node"
app="$install_dir/app/src/server.js"
pidfile="$install_dir/icloud-photos-backup.pid"
log="$IPB_DATA/service.log"
cron=/etc/config/crontab
entry='*/5 * * * * /etc/init.d/iCloudPhotosBackup.sh watchdog # iCloudPhotosBackup-Watchdog'

cron_update() {
    [ -r "$cron" ] || return 1
    if [ "$1" = add ] && [ "$(grep -Fc '# iCloudPhotosBackup-Watchdog' "$cron")" = 1 ] && grep -Fxq "$entry" "$cron"; then
        return 0
    fi
    if [ "$1" = remove ] && ! grep -Fq '# iCloudPhotosBackup-Watchdog' "$cron"; then
        return 0
    fi
    tmp="$(mktemp /etc/config/ipb-cron.XXXXXX)" || return 1
    awk '!/ # iCloudPhotosBackup-Watchdog$/' "$cron" > "$tmp" || { rm -f "$tmp"; return 1; }
    if [ "$1" = add ]; then printf '%s\n' "$entry" >> "$tmp"; fi
    chmod 644 "$tmp"
    mv "$tmp" "$cron" || { rm -f "$tmp"; return 1; }
    crontab "$cron"
}

enabled() {
    [ "$(/sbin/getcfg "$package" Enable -u -d FALSE -f "$qpkg_conf")" = TRUE ]
}

health() {
    "$node" -e 'const r=require("http").get("http://127.0.0.1:19886/health",s=>{s.resume();process.exit(s.statusCode===200&&s.headers["x-ipb-service"]===process.argv[1]?0:1)});r.on("error",()=>process.exit(1));r.setTimeout(800,()=>r.destroy())' "$version" >/dev/null 2>&1
}

ours() {
    case "$1" in ''|*[!0-9]*) return 1;; esac
    [ -r "/proc/$1/cmdline" ] && tr '\000' '\n' < "/proc/$1/cmdline" | grep -Fxq "$app"
}

stop_service() {
    if [ -f "$pidfile" ]; then
        pid="$(cat "$pidfile")"
        if ours "$pid"; then
            kill "$pid" 2>/dev/null || :
            count=0
            while ours "$pid" && [ "$count" -lt 12 ]; do
                sleep 1
                count=$((count + 1))
            done
            if ours "$pid"; then kill -KILL "$pid" 2>/dev/null || :; fi
        fi
        rm -f "$pidfile"
    fi
}

rotate() {
    [ -f "$log" ] || return 0
    if [ "$(wc -c < "$log")" -gt 262144 ]; then
        cp "$log" "$log.1" && : > "$log"
    fi
}

register_desktop_tasks() {
    task_info='/iCloudPhotosBackup/api/qts-tasks?view=qts'
    if [ "$(/sbin/getcfg "$package" Task_Info -f "$qpkg_conf")" != "$task_info" ]; then
        /sbin/setcfg "$package" Task_Info "$task_info" -f "$qpkg_conf" || return 1
    fi
    if [ "$(/sbin/getcfg "$package" Task_Method -f "$qpkg_conf")" != GET ]; then
        /sbin/setcfg "$package" Task_Method GET -f "$qpkg_conf" || return 1
    fi
}

start_service() {
    enabled || return 1
    mkdir -p "$IPB_DATA" && chmod 700 "$IPB_DATA" || return 1
    rotate
    volume="$(df -P "$install_dir" | awk 'NR == 2 { print $NF }')"
    case "$volume" in ''|/|/tmp|/mnt/HDA_ROOT) echo 'QPKG storage volume unavailable.' >> "$log"; return 1;; esac
    TMPDIR="$install_dir/.runtime-tmp"
    mkdir -p "$TMPDIR" && [ ! -L "$TMPDIR" ] && chmod 700 "$TMPDIR" || return 1
    export TMPDIR
    version="$("$node" -p 'require(process.argv[1]).version' "$install_dir/app/package.json" 2>> "$log")" || return 1
    if [ -f "$pidfile" ] && ours "$(cat "$pidfile")"; then
        health && { register_desktop_tasks || echo 'QTS background task registration failed.' >> "$log"; cron_update add; return $?; }
        stop_service
    fi
    engine_version="$("$IPB_ENGINE" --version 2>> "$log")" || return 1
    case "$engine_version" in version:1.37.0,*) ;; *) return 1;; esac
    "$node" "$app" >> "$log" 2>&1 &
    echo "$!" > "$pidfile"
    count=0
    while kill -0 "$(cat "$pidfile")" 2>/dev/null && [ "$count" -lt 10 ]; do
        if health; then
            register_desktop_tasks || echo 'QTS background task registration failed.' >> "$log"
            cron_update add && return 0
            break
        fi
        sleep 1
        count=$((count + 1))
    done
    stop_service
    return 1
}

case "${1:-}" in
    start) start_service;;
    stop) stop_service; cron_update remove;;
    restart) stop_service; start_service;;
    remove) stop_service; cron_update remove;;
    watchdog)
        enabled || exit 0
        rotate
        if version="$("$node" -p 'require(process.argv[1]).version' "$install_dir/app/package.json" 2>> "$log")" && health; then
            register_desktop_tasks || echo 'QTS background task registration failed.' >> "$log"
        fi
        "$node" "$install_dir/app/src/monitor.js" >> "$log" 2>&1
        ;;
    *) exit 1;;
esac
