#define _GNU_SOURCE
#include <errno.h>
#include <fcntl.h>
#include <stdio.h>
#include <sys/stat.h>
#include <sys/types.h>
#include <sys/xattr.h>
#include <unistd.h>

static const char access_acl[] = "system.posix_acl_access";
static const char default_acl[] = "system.posix_acl_default";

static ssize_t read_acl(int fd, const char *name, unsigned char *data, size_t capacity)
{
    ssize_t size = fgetxattr(fd, name, data, capacity);
    if (size < 0 && (errno == ENODATA || errno == ENOTSUP)) return 0;
    return size;
}

static int inherit(int parent, int entry)
{
    struct stat folder, child;
    if (fstat(parent, &folder) || fstat(entry, &child)) return -1;
    const int directory = S_ISDIR(child.st_mode);
    if (!directory && !S_ISREG(child.st_mode)) { errno = EINVAL; return -1; }

    unsigned char acl[65536];
    ssize_t length = read_acl(parent, default_acl, acl, sizeof(acl));
    if (length < 0) return -1;
    const int has_default = length > 0;
    if (!has_default) length = read_acl(parent, access_acl, acl, sizeof(acl));
    if (length < 0) return -1;

    if ((child.st_uid != folder.st_uid || child.st_gid != folder.st_gid) &&
        fchown(entry, folder.st_uid, folder.st_gid) != 0) return -1;

    if (length == 0) return fchmod(entry, folder.st_mode & (directory ? 02777 : 0666));

    /* Linux POSIX ACL xattrs have a 4-byte header and 8-byte entries.
     * Byte two of each entry contains its little-endian permission flags. */
    if (length < 4 || (length - 4) % 8 != 0) { errno = EINVAL; return -1; }
    if (!directory) {
        for (ssize_t i = 6; i < length; i += 8) acl[i] &= (unsigned char)~1u;
    }
    if (fsetxattr(entry, access_acl, acl, (size_t)length, 0) != 0) return -1;
    if (directory && has_default &&
        fsetxattr(entry, default_acl, acl, (size_t)length, 0) != 0) return -1;
    return 0;
}

int main(int argc, char **argv)
{
    if (argc != 3) return 2;
    int parent = open(argv[1], O_RDONLY | O_DIRECTORY | O_NOFOLLOW);
    if (parent < 0) { perror("open parent"); return 1; }
    int entry = open(argv[2], O_RDONLY | O_NOFOLLOW | O_NONBLOCK);
    if (entry < 0) { perror("open entry"); close(parent); return 1; }
    int result = inherit(parent, entry);
    if (result != 0) perror("inherit archive permissions");
    close(entry);
    close(parent);
    return result != 0;
}
