using System;
using System.Collections.Generic;
using System.IO;
using System.Security.Cryptography;
using System.Text;
using System.Web;
using System.Web.Script.Serialization;

public static class MaxvorAdminAuth
{
    private static readonly object FileLock = new object();
    private static readonly JavaScriptSerializer Serializer = new JavaScriptSerializer();
    private const string SessionCookieName = "MAXVOR_ADMIN_SESSION";
    private const int SessionHours = 8;

    public static string HashPassword(string password)
    {
        using (SHA256 sha = SHA256.Create())
        {
            byte[] bytes = sha.ComputeHash(Encoding.UTF8.GetBytes(password ?? ""));
            StringBuilder builder = new StringBuilder(bytes.Length * 2);
            foreach (byte value in bytes) builder.Append(value.ToString("x2"));
            return builder.ToString();
        }
    }

    public static bool IsAuthenticated(HttpContext context)
    {
        HttpCookie cookie = context.Request.Cookies[SessionCookieName];
        if (cookie == null || String.IsNullOrWhiteSpace(cookie.Value)) return false;

        Dictionary<string, object> sessions = ReadSessions(context);
        string tokenHash = HashToken(cookie.Value);
        object rawExpiry;
        if (!sessions.TryGetValue(tokenHash, out rawExpiry)) return false;

        DateTime expiry;
        if (!DateTime.TryParse(Convert.ToString(rawExpiry), null, System.Globalization.DateTimeStyles.RoundtripKind, out expiry)) return false;
        return expiry.ToUniversalTime() > DateTime.UtcNow;
    }

    public static string CreateSession(HttpContext context)
    {
        byte[] bytes = new byte[32];
        using (RandomNumberGenerator rng = RandomNumberGenerator.Create()) rng.GetBytes(bytes);
        string token = Convert.ToBase64String(bytes).Replace("+", "-").Replace("/", "_").TrimEnd('=');
        Dictionary<string, object> sessions = ReadSessions(context);
        sessions[HashToken(token)] = DateTime.UtcNow.AddHours(SessionHours).ToString("o");
        WriteSessions(context, sessions);
        context.Response.AddHeader("Set-Cookie", SessionCookieName + "=" + token + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=" + (SessionHours * 3600));
        return token;
    }

    public static void ClearSession(HttpContext context)
    {
        HttpCookie cookie = context.Request.Cookies[SessionCookieName];
        if (cookie != null && !String.IsNullOrWhiteSpace(cookie.Value))
        {
            Dictionary<string, object> sessions = ReadSessions(context);
            sessions.Remove(HashToken(cookie.Value));
            WriteSessions(context, sessions);
        }
        context.Response.AddHeader("Set-Cookie", SessionCookieName + "=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0");
    }

    public static string GetPasswordHash(HttpContext context)
    {
        string path = PasswordFilePath(context);
        lock (FileLock)
        {
            if (File.Exists(path))
            {
                Dictionary<string, object> saved = Serializer.Deserialize<Dictionary<string, object>>(File.ReadAllText(path, Encoding.UTF8));
                object value;
                if (saved != null && saved.TryGetValue("sha256", out value) && !String.IsNullOrWhiteSpace(Convert.ToString(value))) return Convert.ToString(value);
            }
        }
        return Environment.GetEnvironmentVariable("MAXVOR_ADMIN_PASSWORD_SHA256", EnvironmentVariableTarget.Machine) ?? "";
    }

    public static void SetPasswordHash(HttpContext context, string hash)
    {
        string path = PasswordFilePath(context);
        string tempPath = path + ".tmp";
        lock (FileLock)
        {
            File.WriteAllText(tempPath, Serializer.Serialize(new { sha256 = hash, updatedAt = DateTime.UtcNow.ToString("o") }), new UTF8Encoding(false));
            if (File.Exists(path)) File.Delete(path);
            File.Move(tempPath, path);
        }
    }

    public static bool VerifyPassword(HttpContext context, string password)
    {
        string configured = GetPasswordHash(context);
        return !String.IsNullOrWhiteSpace(configured) &&
               String.Equals(configured, HashPassword(password), StringComparison.OrdinalIgnoreCase);
    }

    private static string PasswordFilePath(HttpContext context)
    {
        return Path.Combine(context.Server.MapPath("~/App_Data"), "admin_password.json");
    }

    private static string SessionsFilePath(HttpContext context)
    {
        return Path.Combine(context.Server.MapPath("~/App_Data"), "admin_sessions.json");
    }

    private static string HashToken(string token)
    {
        return HashPassword(token);
    }

    private static Dictionary<string, object> ReadSessions(HttpContext context)
    {
        string path = SessionsFilePath(context);
        lock (FileLock)
        {
            if (!File.Exists(path)) return new Dictionary<string, object>();
            string json = File.ReadAllText(path, Encoding.UTF8);
            if (String.IsNullOrWhiteSpace(json)) return new Dictionary<string, object>();
            return Serializer.Deserialize<Dictionary<string, object>>(json) ?? new Dictionary<string, object>();
        }
    }

    private static void WriteSessions(HttpContext context, Dictionary<string, object> sessions)
    {
        string path = SessionsFilePath(context);
        string directory = Path.GetDirectoryName(path);
        if (!Directory.Exists(directory)) Directory.CreateDirectory(directory);
        string tempPath = path + ".tmp";
        lock (FileLock)
        {
            File.WriteAllText(tempPath, Serializer.Serialize(sessions), new UTF8Encoding(false));
            if (File.Exists(path)) File.Delete(path);
            File.Move(tempPath, path);
        }
    }
}
