using System.Data;
using System.Reflection;
using Newtonsoft.Json;

namespace JobRequirement.API.Helper
{
    public class DataRowToObject
    {
        public static void SetItemFromRow<T>(T item, DataRow row) where T : new()
        {
            foreach (DataColumn c in row.Table.Columns)
            {
                PropertyInfo? p = item!.GetType().GetProperties().FirstOrDefault(prop =>
                    string.Equals(prop.Name, c.ColumnName, StringComparison.OrdinalIgnoreCase) ||
                    prop.GetCustomAttribute<JsonPropertyAttribute>()?.PropertyName == c.ColumnName);

                if (p == null || !p.CanWrite)
                    continue;

                if (row[c] == DBNull.Value)
                {
                    if (p.PropertyType == typeof(string))
                        p.SetValue(item, "", null);
                    continue;
                }

                object value = row[c];
                Type targetType = Nullable.GetUnderlyingType(p.PropertyType) ?? p.PropertyType;

                try
                {
                    // Already the right type — set directly
                    if (targetType.IsAssignableFrom(value.GetType()))
                    {
                        p.SetValue(item, value, null);
                        continue;
                    }

                    // string target: convert everything via ToString()
                    if (targetType == typeof(string))
                    {
                        p.SetValue(item, value.ToString(), null);
                        continue;
                    }

                    // source is a string — try JSON then primitive conversion
                    if (value is string str)
                    {
                        if (string.IsNullOrWhiteSpace(str))
                            continue;

                        // Target is a collection or complex object — try JSON first
                        if (targetType.IsGenericType || (targetType.IsClass && targetType != typeof(string)))
                        {
                            try
                            {
                                var deserialized = JsonConvert.DeserializeObject(str, targetType);
                                if (deserialized != null)
                                {
                                    p.SetValue(item, deserialized, null);
                                    continue;
                                }
                            }
                            catch { /* fall through to primitive conversion */ }

                            // If target is List<string> and JSON failed, try comma-split
                            if (targetType == typeof(List<string>))
                            {
                                p.SetValue(item, str.Split(',').Select(s => s.Trim()).ToList(), null);
                                continue;
                            }

                            // Skip — can't map string to complex type
                            continue;
                        }

                        // Primitive target — use Convert
                        p.SetValue(item, Convert.ChangeType(str, targetType), null);
                        continue;
                    }

                    // Numeric/other primitive conversions (e.g. int64 -> int32, decimal -> double)
                    if (targetType.IsPrimitive || targetType == typeof(decimal) || targetType == typeof(DateTime))
                    {
                        p.SetValue(item, Convert.ChangeType(value, targetType), null);
                        continue;
                    }

                    // Last resort — try direct Convert
                    p.SetValue(item, Convert.ChangeType(value, targetType), null);
                }
                catch
                {
                    // Skip this column — don't crash the whole mapping
                }
            }
        }

        public static T CreateItemFromRow<T>(DataRow row) where T : new()
        {
            T item = new T();
            SetItemFromRow(item, row);
            return item;
        }

        public static List<T> CreateListFromTable<T>(DataTable tbl) where T : new()
        {
            var lst = new List<T>();
            foreach (DataRow r in tbl.Rows)
                lst.Add(CreateItemFromRow<T>(r));
            return lst;
        }
    }
}
