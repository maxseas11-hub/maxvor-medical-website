<%@ WebHandler Language="C#" Class="AdminAuthHandler" %>

using System;
using System.Collections.Generic;
using System.IO;
using System.Text;
using System.Web;
using System.Web.Script.Serialization;

public class AdminAuthHandler : IHttpHandler
{
    private static readonly JavaScriptSerializer Serializer = new JavaScriptSerializer();

    public void ProcessRequest(HttpContext context)
    {
        context.Response.ContentType = "application/json; charset=utf-8";
        context.Response.AddHeader("Access-Control-Allow-Origin", "*");
        context.Response.AddHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        context.Response.AddHeader("Access-Control-Allow-Headers", "Content-Type");

        if (context.Request.HttpMethod == "OPTIONS")
        {
            context.Response.StatusCode = 204;
            return;
        }

        try
        {
            if (context.Request.HttpMethod == "GET")
            {
                WriteJson(context, new { authenticated = MaxvorAdminAuth.IsAuthenticated(context) });
                return;
            }

            if (context.Request.HttpMethod != "POST")
            {
                context.Response.StatusCode = 405;
                WriteJson(context, new { success = false, error = "Method Not Allowed" });
                return;
            }

            Dictionary<string, object> body = ReadBody(context);
            string action = GetString(body, "action");

            if (action == "login")
            {
                if (String.IsNullOrWhiteSpace(MaxvorAdminAuth.GetPasswordHash(context)))
                {
                    context.Response.StatusCode = 503;
                    WriteJson(context, new { success = false, error = "Admin password is not initialized on the server" });
                    return;
                }

                if (!MaxvorAdminAuth.VerifyPassword(context, GetString(body, "password")))
                {
                    context.Response.StatusCode = 401;
                    WriteJson(context, new { success = false, error = "Invalid administrator password" });
                    return;
                }

                MaxvorAdminAuth.CreateSession(context);
                WriteJson(context, new { success = true });
                return;
            }

            if (action == "logout")
            {
                MaxvorAdminAuth.ClearSession(context);
                WriteJson(context, new { success = true });
                return;
            }

            if (action == "change-password")
            {
                if (!MaxvorAdminAuth.IsAuthenticated(context))
                {
                    context.Response.StatusCode = 401;
                    WriteJson(context, new { success = false, error = "Administrator authentication required" });
                    return;
                }

                string newPassword = GetString(body, "newPassword");
                if (newPassword.Length < 10)
                {
                    context.Response.StatusCode = 400;
                    WriteJson(context, new { success = false, error = "New password must contain at least 10 characters" });
                    return;
                }

                if (!MaxvorAdminAuth.VerifyPassword(context, GetString(body, "currentPassword")))
                {
                    context.Response.StatusCode = 401;
                    WriteJson(context, new { success = false, error = "Current password is incorrect" });
                    return;
                }

                MaxvorAdminAuth.SetPasswordHash(context, MaxvorAdminAuth.HashPassword(newPassword));
                MaxvorAdminAuth.ClearSession(context);
                WriteJson(context, new { success = true, message = "Password changed; please sign in again" });
                return;
            }

            context.Response.StatusCode = 400;
            WriteJson(context, new { success = false, error = "Unknown authentication action" });
        }
        catch (Exception ex)
        {
            context.Response.StatusCode = 500;
            WriteJson(context, new { success = false, error = HttpUtility.JavaScriptStringEncode(ex.Message) });
        }
    }

    private static Dictionary<string, object> ReadBody(HttpContext context)
    {
        using (StreamReader reader = new StreamReader(context.Request.InputStream, Encoding.UTF8))
        {
            string body = reader.ReadToEnd();
            if (String.IsNullOrWhiteSpace(body)) return new Dictionary<string, object>();
            return Serializer.Deserialize<Dictionary<string, object>>(body) ?? new Dictionary<string, object>();
        }
    }

    private static string GetString(Dictionary<string, object> body, string key)
    {
        object value;
        return body != null && body.TryGetValue(key, out value) && value != null ? Convert.ToString(value) : "";
    }

    private static void WriteJson(HttpContext context, object payload)
    {
        context.Response.Write(Serializer.Serialize(payload));
    }

    public bool IsReusable { get { return false; } }
}
