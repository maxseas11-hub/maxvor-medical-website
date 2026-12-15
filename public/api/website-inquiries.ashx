<%@ WebHandler Language="C#" Class="WebsiteInquiriesHandler" %>

using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Web;
using System.Web.Script.Serialization;

public class WebsiteInquiriesHandler : IHttpHandler
{
    private static readonly object FileLock = new object();
    private static readonly JavaScriptSerializer Serializer = new JavaScriptSerializer();

    public void ProcessRequest(HttpContext context)
    {
        context.Response.ContentType = "application/json; charset=utf-8";
        context.Response.AddHeader("Access-Control-Allow-Origin", "*");
        context.Response.AddHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        context.Response.AddHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

        if (context.Request.HttpMethod == "OPTIONS")
        {
            context.Response.StatusCode = 204;
            return;
        }

        string appDataDir = context.Server.MapPath("~/App_Data");
        string dataFilePath = Path.Combine(appDataDir, "website_inquiries.json");

        try
        {
            if (!Directory.Exists(appDataDir))
            {
                Directory.CreateDirectory(appDataDir);
            }

            if (context.Request.HttpMethod == "GET")
            {
                if (!MaxvorAdminAuth.IsAuthenticated(context))
                {
                    context.Response.StatusCode = 401;
                    WriteJson(context, new { success = false, error = "Administrator authentication required" });
                    return;
                }

                WriteJson(context, ReadRecords(dataFilePath));
                return;
            }

            if (context.Request.HttpMethod == "POST")
            {
                Dictionary<string, object> record = ReadBody(context);
                string id = GetString(record, "id");
                if (string.IsNullOrWhiteSpace(id))
                {
                    context.Response.StatusCode = 400;
                    WriteJson(context, new { success = false, error = "Inquiry ID is required" });
                    return;
                }

                string source = GetString(record, "source");
                if (source != "website_form")
                {
                    if (!MaxvorAdminAuth.IsAuthenticated(context))
                    {
                        context.Response.StatusCode = 401;
                        WriteJson(context, new { success = false, error = "Administrator authentication required" });
                        return;
                    }
                    if (source != "legacy_website_form" && source != "manual") source = "manual";
                }
                else
                {
                    source = "website_form";
                }
                record["source"] = source;
                List<Dictionary<string, object>> records = ReadRecords(dataFilePath);
                records.RemoveAll(item => string.Equals(GetString(item, "id"), id, StringComparison.OrdinalIgnoreCase));
                records.Insert(0, record);
                WriteRecords(dataFilePath, records);
                WriteJson(context, new { success = true, record = record });
                return;
            }

            if (context.Request.HttpMethod == "PUT")
            {
                if (!MaxvorAdminAuth.IsAuthenticated(context))
                {
                    context.Response.StatusCode = 401;
                    WriteJson(context, new { success = false, error = "Administrator authentication required" });
                    return;
                }

                Dictionary<string, object> record = ReadBody(context);
                string id = GetString(record, "id");
                if (string.IsNullOrWhiteSpace(id))
                {
                    context.Response.StatusCode = 400;
                    WriteJson(context, new { success = false, error = "Inquiry ID is required" });
                    return;
                }

                List<Dictionary<string, object>> records = ReadRecords(dataFilePath);
                int index = records.FindIndex(item => string.Equals(GetString(item, "id"), id, StringComparison.OrdinalIgnoreCase));
                if (index < 0)
                {
                    context.Response.StatusCode = 404;
                    WriteJson(context, new { success = false, error = "Inquiry not found" });
                    return;
                }

                record["source"] = GetString(record, "source") == "legacy_website_form"
                    ? "legacy_website_form"
                    : (GetString(record, "source") == "manual" ? "manual" : "website_form");
                records[index] = record;
                WriteRecords(dataFilePath, records);
                WriteJson(context, new { success = true, record = record });
                return;
            }

            if (context.Request.HttpMethod == "DELETE")
            {
                if (!MaxvorAdminAuth.IsAuthenticated(context))
                {
                    context.Response.StatusCode = 401;
                    WriteJson(context, new { success = false, error = "Administrator authentication required" });
                    return;
                }

                string id = context.Request.QueryString["id"];
                if (string.IsNullOrWhiteSpace(id))
                {
                    context.Response.StatusCode = 400;
                    WriteJson(context, new { success = false, error = "Inquiry ID is required" });
                    return;
                }

                List<Dictionary<string, object>> records = ReadRecords(dataFilePath);
                int before = records.Count;
                records.RemoveAll(item => string.Equals(GetString(item, "id"), id, StringComparison.OrdinalIgnoreCase));
                WriteRecords(dataFilePath, records);
                WriteJson(context, new { success = true, deleted = before != records.Count });
                return;
            }

            context.Response.StatusCode = 405;
            WriteJson(context, new { success = false, error = "Method Not Allowed" });
        }
        catch (Exception ex)
        {
            context.Response.StatusCode = 500;
            WriteJson(context, new { success = false, error = HttpUtility.JavaScriptStringEncode(ex.Message) });
        }
    }

    private static List<Dictionary<string, object>> ReadRecords(string path)
    {
        lock (FileLock)
        {
            if (!File.Exists(path)) return new List<Dictionary<string, object>>();
            string json = File.ReadAllText(path, Encoding.UTF8);
            if (string.IsNullOrWhiteSpace(json)) return new List<Dictionary<string, object>>();
            List<Dictionary<string, object>> records = Serializer.Deserialize<List<Dictionary<string, object>>>(json);
            return records ?? new List<Dictionary<string, object>>();
        }
    }

    private static void WriteRecords(string path, List<Dictionary<string, object>> records)
    {
        lock (FileLock)
        {
            string tempPath = path + ".tmp";
            File.WriteAllText(tempPath, Serializer.Serialize(records), new UTF8Encoding(false));
            if (File.Exists(path)) File.Delete(path);
            File.Move(tempPath, path);
        }
    }

    private static Dictionary<string, object> ReadBody(HttpContext context)
    {
        using (StreamReader reader = new StreamReader(context.Request.InputStream, Encoding.UTF8))
        {
            string body = reader.ReadToEnd();
            if (string.IsNullOrWhiteSpace(body)) return new Dictionary<string, object>();
            return Serializer.Deserialize<Dictionary<string, object>>(body) ?? new Dictionary<string, object>();
        }
    }

    private static string GetString(Dictionary<string, object> record, string key)
    {
        object value;
        return record != null && record.TryGetValue(key, out value) && value != null ? Convert.ToString(value) : "";
    }

    private static void WriteJson(HttpContext context, object payload)
    {
        context.Response.Write(Serializer.Serialize(payload));
    }

    public bool IsReusable { get { return false; } }
}
