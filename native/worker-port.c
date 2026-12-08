#define _GNU_SOURCE
#include <arpa/inet.h>
#include <errno.h>
#include <stdlib.h>
#include <sys/socket.h>
#include <sys/syscall.h>
#include <unistd.h>

/* iCloudPD 1.35.0 hard-codes TCP 8080. Apply the replacement only to the
 * configured IPv4 loopback endpoint in the downloader process. */
int bind(int fd, const struct sockaddr *address, socklen_t length)
{
    if (address != NULL && length == sizeof(struct sockaddr_in) &&
        address->sa_family == AF_INET) {
        struct sockaddr_in local = *(const struct sockaddr_in *)address;
        if (local.sin_port == htons(8080) && (ntohl(local.sin_addr.s_addr) >> 16) == 0x7f00) {
            const char *host = getenv("IPB_WORKER_HOST");
            const char *value = getenv("IPB_WORKER_PORT");
            struct in_addr expected;
            if (host != NULL && inet_pton(AF_INET, host, &expected) == 1 &&
                expected.s_addr == local.sin_addr.s_addr) {
                char *end;
                long port = value == NULL ? 0 : strtol(value, &end, 10);
                if (port < 1024 || port > 65535 || port == 8080 || *end != '\0') {
                    errno = EINVAL;
                    return -1;
                }
                local.sin_port = htons((unsigned short)port);
                int result = (int)syscall(SYS_bind, fd, &local, length);
                if (result == 0) {
                    static const char ready[] = "ipb-bind-ready\n";
                    size_t remaining = sizeof(ready) - 1;
                    const char *message = ready;
                    while (remaining > 0) {
                        ssize_t sent = write(3, message, remaining);
                        if (sent < 0 && errno == EINTR) continue;
                        if (sent <= 0) break;
                        remaining -= (size_t)sent;
                        message += sent;
                    }
                }
                return result;
            }
        }
    }
    return (int)syscall(SYS_bind, fd, address, length);
}
