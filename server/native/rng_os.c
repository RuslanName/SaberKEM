/*
 * OS CSPRNG drop-in for Reference_Implementation_KEM (replaces OpenSSL-based rng.c).
 * Implements rng.h: randombytes_init is a no-op; randombytes reads the system RNG.
 */

#include "rng.h"
#include <stddef.h>

#if defined(_WIN32)
#include <windows.h>
#include <bcrypt.h>
#pragma comment(lib, "bcrypt.lib")
#else
#include <errno.h>
#include <fcntl.h>
#include <stdio.h>
#include <unistd.h>
#endif

void randombytes_init(
    unsigned char *entropy_input,
    unsigned char *personalization_string,
    int security_strength)
{
    (void)entropy_input;
    (void)personalization_string;
    (void)security_strength;
}

#if defined(_WIN32)
int randombytes(unsigned char *x, unsigned long long xlen)
{
    while (xlen > 0UL) {
        ULONG chunk = xlen > 0xffffffffUL ? 0xffffffffUL : (ULONG)xlen;
        NTSTATUS status = BCryptGenRandom(NULL, x, chunk, BCRYPT_USE_SYSTEM_PREFERRED_RNG);
        if (status != 0)
            return -4;
        x += chunk;
        xlen -= chunk;
    }
    return RNG_SUCCESS;
}
#else
int randombytes(unsigned char *x, unsigned long long xlen)
{
    int fd = open("/dev/urandom", O_RDONLY);
    if (fd < 0)
        return -4;

    while (xlen > 0ULL) {
        size_t chunk = xlen > 0x80000000u ? 0x80000000u : (size_t)xlen;
        ssize_t n = read(fd, x, chunk);
        if (n < 0) {
            if (errno == EINTR)
                continue;
            close(fd);
            return -4;
        }
        if (n == 0) {
            close(fd);
            return -4;
        }
        x += (size_t)n;
        xlen -= (unsigned long long)n;
    }

    close(fd);
    return RNG_SUCCESS;
}
#endif
