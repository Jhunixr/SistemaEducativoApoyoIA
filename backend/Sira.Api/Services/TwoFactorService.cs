using System.Collections.Concurrent;
using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.WebUtilities;

namespace Sira.Api.Services;

public sealed record TwoFactorChallenge(int UserId, string Secret, bool RequiresSetup, DateTimeOffset ExpiresAt);

public sealed class TwoFactorChallengeStore
{
    private readonly ConcurrentDictionary<string, TwoFactorChallenge> challenges = new();

    public (string Id, TwoFactorChallenge Challenge) Create(int userId, string secret, bool requiresSetup)
    {
        PurgeExpired();
        var id = WebEncoders.Base64UrlEncode(RandomNumberGenerator.GetBytes(32));
        var challenge = new TwoFactorChallenge(userId, secret, requiresSetup, DateTimeOffset.UtcNow.AddMinutes(5));
        challenges[id] = challenge;
        return (id, challenge);
    }

    public bool TryGet(string id, out TwoFactorChallenge challenge)
    {
        if (challenges.TryGetValue(id, out challenge!) && challenge.ExpiresAt > DateTimeOffset.UtcNow) return true;
        challenges.TryRemove(id, out _);
        return false;
    }

    public void Consume(string id) => challenges.TryRemove(id, out _);
    private void PurgeExpired()
    {
        foreach (var item in challenges.Where(x => x.Value.ExpiresAt <= DateTimeOffset.UtcNow)) challenges.TryRemove(item.Key, out _);
    }
}

public sealed class TwoFactorService(IConfiguration configuration)
{
    private const string Alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

    public string GenerateSecret() => Base32Encode(RandomNumberGenerator.GetBytes(20));

    public string BuildOtpAuthUri(string secret, string account) =>
        $"otpauth://totp/SIRA:{Uri.EscapeDataString(account)}?secret={secret}&issuer=SIRA&algorithm=SHA1&digits=6&period=30";

    public bool VerifyCode(string secret, string code)
    {
        if (code.Length != 6 || !code.All(char.IsDigit)) return false;
        var counter = DateTimeOffset.UtcNow.ToUnixTimeSeconds() / 30;
        return Enumerable.Range(-1, 3).Any(offset => CryptographicOperations.FixedTimeEquals(
            Encoding.ASCII.GetBytes(GenerateCode(secret, counter + offset)), Encoding.ASCII.GetBytes(code)));
    }

    public string Protect(string secret)
    {
        var key = EncryptionKey();
        var nonce = RandomNumberGenerator.GetBytes(12);
        var plaintext = Encoding.UTF8.GetBytes(secret);
        var ciphertext = new byte[plaintext.Length];
        var tag = new byte[16];
        using var aes = new AesGcm(key, 16);
        aes.Encrypt(nonce, plaintext, ciphertext, tag);
        return Convert.ToBase64String(nonce.Concat(tag).Concat(ciphertext).ToArray());
    }

    public string Unprotect(string protectedSecret)
    {
        var payload = Convert.FromBase64String(protectedSecret);
        if (payload.Length < 29) throw new CryptographicException("Secreto 2FA inválido.");
        var plaintext = new byte[payload.Length - 28];
        using var aes = new AesGcm(EncryptionKey(), 16);
        aes.Decrypt(payload[..12], payload[12..28], payload[28..], plaintext);
        return Encoding.UTF8.GetString(plaintext);
    }

    private byte[] EncryptionKey()
    {
        var configured = configuration["Security:TotpEncryptionKey"];
        if (string.IsNullOrWhiteSpace(configured)) throw new InvalidOperationException("Configure Security__TotpEncryptionKey con 32 bytes en Base64.");
        var key = Convert.FromBase64String(configured);
        return key.Length == 32 ? key : throw new InvalidOperationException("Security__TotpEncryptionKey debe contener exactamente 32 bytes.");
    }

    private static string GenerateCode(string secret, long counter)
    {
        var counterBytes = BitConverter.GetBytes(counter);
        if (BitConverter.IsLittleEndian) Array.Reverse(counterBytes);
        using var hmac = new HMACSHA1(Base32Decode(secret));
        var hash = hmac.ComputeHash(counterBytes);
        var offset = hash[^1] & 0x0f;
        var binary = ((hash[offset] & 0x7f) << 24) | ((hash[offset + 1] & 0xff) << 16) | ((hash[offset + 2] & 0xff) << 8) | (hash[offset + 3] & 0xff);
        return (binary % 1_000_000).ToString("D6", CultureInfo.InvariantCulture);
    }

    private static string Base32Encode(byte[] bytes)
    {
        var output = new StringBuilder();
        var buffer = 0; var bitsLeft = 0;
        foreach (var value in bytes)
        {
            buffer = (buffer << 8) | value; bitsLeft += 8;
            while (bitsLeft >= 5) { output.Append(Alphabet[(buffer >> (bitsLeft - 5)) & 31]); bitsLeft -= 5; }
        }
        if (bitsLeft > 0) output.Append(Alphabet[(buffer << (5 - bitsLeft)) & 31]);
        return output.ToString();
    }

    private static byte[] Base32Decode(string input)
    {
        var output = new List<byte>(); var buffer = 0; var bitsLeft = 0;
        foreach (var character in input.Trim().TrimEnd('=').ToUpperInvariant())
        {
            var value = Alphabet.IndexOf(character); if (value < 0) throw new FormatException("Secreto TOTP inválido.");
            buffer = (buffer << 5) | value; bitsLeft += 5;
            if (bitsLeft >= 8) { output.Add((byte)(buffer >> (bitsLeft - 8))); bitsLeft -= 8; }
        }
        return output.ToArray();
    }
}
