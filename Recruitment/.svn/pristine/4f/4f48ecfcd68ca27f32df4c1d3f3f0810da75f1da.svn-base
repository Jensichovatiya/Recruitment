
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Usp_AddEditCareersSettings]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[Usp_AddEditCareersSettings]
GO

CREATE PROCEDURE [dbo].[Usp_AddEditCareersSettings]
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @SettingsId BIGINT;
        
        -- Parse SettingsId from JSON
        SELECT @SettingsId = TRY_CAST(JSON_VALUE(@JsonData, '$.settingsId') AS BIGINT);

        -- If SettingsId is 0 or NULL, try to find the latest existing record to update it
        IF ISNULL(@SettingsId, 0) = 0
        BEGIN
            SELECT TOP 1 @SettingsId = SettingsId FROM Tracket_Master_CareersSite WHERE ISNULL(IsDeleted, 0) = 0 ORDER BY SettingsId DESC;
        END

        IF EXISTS (SELECT 1 FROM Tracket_Master_CareersSite WHERE SettingsId = @SettingsId)
        BEGIN
            -- UPDATE (Ensure NO NULLs are passed to non-nullable columns)
            UPDATE Tracket_Master_CareersSite
            SET 
                CompanyName = ISNULL(JSON_VALUE(@JsonData, '$.companyName'), CompanyName),
                CompanyTagline = ISNULL(JSON_VALUE(@JsonData, '$.tagline'), CompanyTagline),
                CompanyDescription = ISNULL(JSON_VALUE(@JsonData, '$.about'), CompanyDescription),
                CompanyEmail = ISNULL(JSON_VALUE(@JsonData, '$.email'), CompanyEmail),
                CompanyPhone = ISNULL(JSON_VALUE(@JsonData, '$.phone'), CompanyPhone),
                CompanyAddress = ISNULL(JSON_VALUE(@JsonData, '$.address'), CompanyAddress),
                PrimaryColor = ISNULL(JSON_VALUE(@JsonData, '$.primaryColor'), PrimaryColor),
                AccentColor = ISNULL(JSON_VALUE(@JsonData, '$.accentColor'), AccentColor),
                BackgroundColor = ISNULL(JSON_VALUE(@JsonData, '$.bgColor'), BackgroundColor),
                TextColor = ISNULL(JSON_VALUE(@JsonData, '$.textColor'), TextColor),
                LogoUrl = ISNULL(JSON_VALUE(@JsonData, '$.logoUrl'), LogoUrl),
                CoverImageUrl = ISNULL(JSON_VALUE(@JsonData, '$.coverUrl'), CoverImageUrl),
                HeaderTitle = ISNULL(JSON_VALUE(@JsonData, '$.heroTitle'), HeaderTitle),
                HeaderSubtitle = ISNULL(JSON_VALUE(@JsonData, '$.heroSubtitle'), HeaderSubtitle),
                ShowHeroSection = CASE 
                    WHEN JSON_VALUE(@JsonData, '$.showHero') = 'true' THEN 1 
                    WHEN JSON_VALUE(@JsonData, '$.showHero') = 'false' THEN 0 
                    ELSE ShowHeroSection -- Fallback to current value if missing
                END,
                ApplyButtonText = ISNULL(JSON_VALUE(@JsonData, '$.applyBtnText'), ApplyButtonText),
                JobLayoutStyle = ISNULL(JSON_VALUE(@JsonData, '$.jobListLayout'), JobLayoutStyle),
                ShowFilters = CASE 
                    WHEN JSON_VALUE(@JsonData, '$.showDeptFilter') = 'true' OR JSON_VALUE(@JsonData, '$.showLocationFilter') = 'true' THEN 1 
                    WHEN JSON_VALUE(@JsonData, '$.showDeptFilter') = 'false' AND JSON_VALUE(@JsonData, '$.showLocationFilter') = 'false' THEN 0 
                    ELSE ShowFilters 
                END,
                AllowJobSearch = CASE 
                    WHEN JSON_VALUE(@JsonData, '$.showSearch') = 'true' THEN 1 
                    WHEN JSON_VALUE(@JsonData, '$.showSearch') = 'false' THEN 0 
                    ELSE AllowJobSearch 
                END,
                ShowSalary = CASE 
                    WHEN JSON_VALUE(@JsonData, '$.showSalary') = 'true' THEN 1 
                    WHEN JSON_VALUE(@JsonData, '$.showSalary') = 'false' THEN 0 
                    ELSE ShowSalary 
                END,
                ShowApplicants = CASE 
                    WHEN JSON_VALUE(@JsonData, '$.showApplicants') = 'true' THEN 1 
                    WHEN JSON_VALUE(@JsonData, '$.showApplicants') = 'false' THEN 0 
                    ELSE ShowApplicants 
                END,
                FooterTitle = ISNULL(JSON_VALUE(@JsonData, '$.footerText'), FooterTitle),
                ShowPoweredByTracket = CASE 
                    WHEN JSON_VALUE(@JsonData, '$.showPoweredBy') = 'true' THEN 1 
                    WHEN JSON_VALUE(@JsonData, '$.showPoweredBy') = 'false' THEN 0 
                    ELSE ShowPoweredByTracket 
                END,
                ShowPrivacyPolicy = CASE 
                    WHEN JSON_VALUE(@JsonData, '$.showPrivacyLink') = 'true' THEN 1 
                    WHEN JSON_VALUE(@JsonData, '$.showPrivacyLink') = 'false' THEN 0 
                    ELSE ShowPrivacyPolicy 
                END,
                ShowTermsCondition = CASE 
                    WHEN JSON_VALUE(@JsonData, '$.showTermsLink') = 'true' THEN 1 
                    WHEN JSON_VALUE(@JsonData, '$.showTermsLink') = 'false' THEN 0 
                    ELSE ShowTermsCondition 
                END,
                UpdatedBy = 'Admin',
                UpdatedDate = GETDATE()
            WHERE SettingsId = @SettingsId;

            SELECT 200 AS ResultStatus, 'Settings updated successfully' AS ResultMessage;
        END
        ELSE
        BEGIN
            -- INSERT (Ensure NO NULLs are passed to non-nullable columns)
            INSERT INTO Tracket_Master_CareersSite (
                CompanyName, CompanyTagline, CompanyDescription, CompanyEmail, CompanyPhone, CompanyAddress,
                PrimaryColor, AccentColor, BackgroundColor, TextColor, LogoUrl, CoverImageUrl,
                HeaderTitle, HeaderSubtitle, ShowHeroSection, ApplyButtonText, JobLayoutStyle,
                ShowFilters, AllowJobSearch, ShowSalary, ShowApplicants, FooterTitle,
                ShowPoweredByTracket, ShowPrivacyPolicy, ShowTermsCondition,
                CreatedBy, CreatedDate, IsDeleted
            )
            VALUES (
                ISNULL(JSON_VALUE(@JsonData, '$.companyName'), ''),
                ISNULL(JSON_VALUE(@JsonData, '$.tagline'), ''),
                ISNULL(JSON_VALUE(@JsonData, '$.about'), ''),
                ISNULL(JSON_VALUE(@JsonData, '$.email'), ''),
                ISNULL(JSON_VALUE(@JsonData, '$.phone'), ''),
                ISNULL(JSON_VALUE(@JsonData, '$.address'), ''),
                ISNULL(JSON_VALUE(@JsonData, '$.primaryColor'), ''),
                ISNULL(JSON_VALUE(@JsonData, '$.accentColor'), ''),
                ISNULL(JSON_VALUE(@JsonData, '$.bgColor'), '#ffffff'),
                ISNULL(JSON_VALUE(@JsonData, '$.textColor'), '#212121'),
                ISNULL(JSON_VALUE(@JsonData, '$.logoUrl'), ''),
                ISNULL(JSON_VALUE(@JsonData, '$.coverUrl'), ''),
                ISNULL(JSON_VALUE(@JsonData, '$.heroTitle'), ''),
                ISNULL(JSON_VALUE(@JsonData, '$.heroSubtitle'), ''),
                CASE WHEN JSON_VALUE(@JsonData, '$.showHero') = 'true' THEN 1 ELSE 0 END,
                ISNULL(JSON_VALUE(@JsonData, '$.applyBtnText'), 'Apply Now'),
                ISNULL(JSON_VALUE(@JsonData, '$.jobListLayout'), 'table'),
                CASE WHEN JSON_VALUE(@JsonData, '$.showDeptFilter') = 'true' OR JSON_VALUE(@JsonData, '$.showLocationFilter') = 'true' THEN 1 ELSE 0 END,
                CASE WHEN JSON_VALUE(@JsonData, '$.showSearch') = 'true' THEN 1 ELSE 0 END,
                CASE WHEN JSON_VALUE(@JsonData, '$.showSalary') = 'true' THEN 1 ELSE 0 END,
                CASE WHEN JSON_VALUE(@JsonData, '$.showApplicants') = 'true' THEN 1 ELSE 0 END,
                ISNULL(JSON_VALUE(@JsonData, '$.footerText'), ''),
                CASE WHEN JSON_VALUE(@JsonData, '$.showPoweredBy') = 'true' THEN 1 ELSE 0 END,
                CASE WHEN JSON_VALUE(@JsonData, '$.showPrivacyLink') = 'true' THEN 1 ELSE 0 END,
                CASE WHEN JSON_VALUE(@JsonData, '$.showTermsLink') = 'true' THEN 1 ELSE 0 END,
                'Admin', GETDATE(), 0
            );
            
            SET @SettingsId = SCOPE_IDENTITY();
            SELECT 200 AS ResultStatus, 'Settings created successfully' AS ResultMessage;
        END

        -- Return the updated/created record
        SELECT * FROM Tracket_Master_CareersSite WHERE SettingsId = @SettingsId;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
