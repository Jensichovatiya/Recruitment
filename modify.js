const fs = require('fs');
let sql = fs.readFileSync('d:\\Maitri\\tutor\\create_payment_gateway_system.sql', 'utf8');

const methodsTableSql = \-- 2.5 Create Payment Gateway Methods Table
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Tracket_PaymentGatewayMethods')
BEGIN
    CREATE TABLE Tracket_PaymentGatewayMethods (
        MethodID INT IDENTITY(1,1) PRIMARY KEY,
        GatewayID INT NOT NULL FOREIGN KEY REFERENCES Tracket_PaymentGateway(GatewayID) ON DELETE CASCADE,
        MethodKey NVARCHAR(50) NOT NULL,
        MethodLabel NVARCHAR(100) NOT NULL,
        IsEnabled BIT NOT NULL DEFAULT 1,
        CreatedDate DATETIME DEFAULT GETUTCDATE()
    );
END
GO\;
sql = sql.replace('-- 3. Stored Procedures', methodsTableSql + '\n\n-- 3. Stored Procedures');

sql = sql.replace(
  /@User NVARCHAR\(100\) = 'System'\r\nAS/,
  \@User NVARCHAR(100) = 'System',
    @MethodsJSON NVARCHAR(MAX) = NULL
AS\
);

sql = sql.replace(
  /SELECT 200 AS StatusCode, 'Payment Gateway updated successfully' AS Message;\r\n    END\r\n    ELSE\r\n    BEGIN\r\n        INSERT INTO Tracket_PaymentGateway \(GatewayName, KeyId, KeySecret, WebhookKey, EnvironmentMode, IsActive, GatewayMetadata, CreatedBy, CreatedDate\)\r\n        VALUES \(@GatewayName, @KeyId, @KeySecret, @WebhookKey, @EnvironmentMode, @IsActive, @GatewayMetadata, @User, GETUTCDATE\(\)\);\r\n        \r\n        SELECT 200 AS StatusCode, 'Payment Gateway saved successfully' AS Message;\r\n    END/,
  \        DECLARE @UpdatedGatewayID INT;
        SELECT @UpdatedGatewayID = GatewayID FROM Tracket_PaymentGateway WHERE GatewayName = @GatewayName;
        
        IF @MethodsJSON IS NOT NULL
        BEGIN
            DELETE FROM Tracket_PaymentGatewayMethods WHERE GatewayID = @UpdatedGatewayID;
            INSERT INTO Tracket_PaymentGatewayMethods (GatewayID, MethodKey, MethodLabel, IsEnabled)
            SELECT @UpdatedGatewayID, MethodKey, MethodLabel, IsEnabled
            FROM OPENJSON(@MethodsJSON)
            WITH (MethodKey NVARCHAR(50) '$.methodKey', MethodLabel NVARCHAR(100) '$.methodLabel', IsEnabled BIT '$.isEnabled');
        END

        SELECT 200 AS StatusCode, 'Payment Gateway updated successfully' AS Message;
    END
    ELSE
    BEGIN
        INSERT INTO Tracket_PaymentGateway (GatewayName, KeyId, KeySecret, WebhookKey, EnvironmentMode, IsActive, GatewayMetadata, CreatedBy, CreatedDate)
        VALUES (@GatewayName, @KeyId, @KeySecret, @WebhookKey, @EnvironmentMode, @IsActive, @GatewayMetadata, @User, GETUTCDATE());
        
        DECLARE @NewGatewayID INT = SCOPE_IDENTITY();

        IF @MethodsJSON IS NOT NULL
        BEGIN
            INSERT INTO Tracket_PaymentGatewayMethods (GatewayID, MethodKey, MethodLabel, IsEnabled)
            SELECT @NewGatewayID, MethodKey, MethodLabel, IsEnabled
            FROM OPENJSON(@MethodsJSON)
            WITH (MethodKey NVARCHAR(50) '$.methodKey', MethodLabel NVARCHAR(100) '$.methodLabel', IsEnabled BIT '$.isEnabled');
        END
        
        SELECT 200 AS StatusCode, 'Payment Gateway saved successfully' AS Message;
    END\
);

sql = sql.replace(
  /@User NVARCHAR\(100\) = 'System'\r\nAS/,
  \@User NVARCHAR(100) = 'System',
    @MethodsJSON NVARCHAR(MAX) = NULL
AS\
);

sql = sql.replace(
  /        WHERE GatewayID = @GatewayID;\r\n        \r\n        SELECT 200 AS StatusCode, 'Payment Gateway updated successfully' AS Message;\r\n    END/,
  \        WHERE GatewayID = @GatewayID;
        
        IF @MethodsJSON IS NOT NULL
        BEGIN
            DELETE FROM Tracket_PaymentGatewayMethods WHERE GatewayID = @GatewayID;
            INSERT INTO Tracket_PaymentGatewayMethods (GatewayID, MethodKey, MethodLabel, IsEnabled)
            SELECT @GatewayID, MethodKey, MethodLabel, IsEnabled
            FROM OPENJSON(@MethodsJSON)
            WITH (MethodKey NVARCHAR(50) '$.methodKey', MethodLabel NVARCHAR(100) '$.methodLabel', IsEnabled BIT '$.isEnabled');
        END

        SELECT 200 AS StatusCode, 'Payment Gateway updated successfully' AS Message;
    END\
);

sql = sql.replace(
  /    IF @GatewayID IS NULL\r\n    BEGIN\r\n        SELECT \* FROM Tracket_PaymentGateway ORDER BY GatewayName;\r\n    END\r\n    ELSE\r\n    BEGIN\r\n        SELECT \* FROM Tracket_PaymentGateway WHERE GatewayID = @GatewayID;\r\n    END/,
  \    IF @GatewayID IS NULL
    BEGIN
        SELECT g.*, 
            (SELECT m.MethodKey AS methodKey, m.MethodLabel AS methodLabel, m.IsEnabled AS isEnabled
             FROM Tracket_PaymentGatewayMethods m 
             WHERE m.GatewayID = g.GatewayID 
             FOR JSON PATH) AS EnabledMethodsJSON
        FROM Tracket_PaymentGateway g
        ORDER BY g.GatewayName;
    END
    ELSE
    BEGIN
        SELECT g.*, 
            (SELECT m.MethodKey AS methodKey, m.MethodLabel AS methodLabel, m.IsEnabled AS isEnabled
             FROM Tracket_PaymentGatewayMethods m 
             WHERE m.GatewayID = g.GatewayID 
             FOR JSON PATH) AS EnabledMethodsJSON
        FROM Tracket_PaymentGateway g 
        WHERE g.GatewayID = @GatewayID;
    END\
);

fs.writeFileSync('d:\\Maitri\\tutor\\create_payment_gateway_system.sql', sql);
console.log('Done!');

