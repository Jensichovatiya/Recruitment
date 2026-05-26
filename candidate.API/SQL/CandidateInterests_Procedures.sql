-- Procedure to Save Candidate Interests
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_CandidateInterests_Save]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_CandidateInterests_Save]
GO

CREATE PROCEDURE USP_CandidateInterests_Save
    @CandidateId INT,
    @OpenToWork BIT,
    @NoticePeriod NVARCHAR(50),
    @AvailableFrom NVARCHAR(50),
    @YearsOfExperience INT,
    @SalaryMin INT,
    @SalaryMax INT,
    @EmailAlerts BIT,
    @WhatsappAlerts BIT,
    @Roles NVARCHAR(MAX), -- Comma separated
    @Locations NVARCHAR(MAX), -- Comma separated
    @Industries NVARCHAR(MAX), -- Comma separated
    @WorkModes NVARCHAR(MAX), -- Comma separated
    @CompanySizes NVARCHAR(MAX), -- Comma separated
    @UpdatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;

        -- 1. Save Main Interests
        IF EXISTS (SELECT 1 FROM Tracket_Master_CandidateInterests WHERE CandidateId = @CandidateId AND IsDeleted = 0)
        BEGIN
            UPDATE Tracket_Master_CandidateInterests
            SET 
                OpenToWork = @OpenToWork,
                NoticePeriod = @NoticePeriod,
                AvailableFrom = @AvailableFrom,
                YearsOfExperience = @YearsOfExperience,
                SalaryMin = @SalaryMin,
                SalaryMax = @SalaryMax,
                EmailAlerts = @EmailAlerts,
                WhatsappAlerts = @WhatsappAlerts,
                UpdatedBy = @UpdatedBy,
                UpdatedDate = GETDATE()
            WHERE CandidateId = @CandidateId;
        END
        ELSE
        BEGIN
            INSERT INTO Tracket_Master_CandidateInterests 
            (CandidateId, OpenToWork, NoticePeriod, AvailableFrom, YearsOfExperience, SalaryMin, SalaryMax, EmailAlerts, WhatsappAlerts, CreatedBy)
            VALUES 
            (@CandidateId, @OpenToWork, @NoticePeriod, @AvailableFrom, @YearsOfExperience, @SalaryMin, @SalaryMax, @EmailAlerts, @WhatsappAlerts, @UpdatedBy);
        END

        -- 2. Handle Preferred Roles
        DELETE FROM Tracket_Master_CandidatePreferredRoles WHERE CandidateId = @CandidateId;
        IF @Roles IS NOT NULL AND @Roles <> ''
        BEGIN
            INSERT INTO Tracket_Master_CandidatePreferredRoles (CandidateId, RoleName, CreatedBy)
            SELECT @CandidateId, value, @UpdatedBy FROM STRING_SPLIT(@Roles, ',');
        END

        -- 3. Handle Preferred Locations
        DELETE FROM Tracket_Master_CandidatePreferredLocations WHERE CandidateId = @CandidateId;
        IF @Locations IS NOT NULL AND @Locations <> ''
        BEGIN
            INSERT INTO Tracket_Master_CandidatePreferredLocations (CandidateId, LocationName, CreatedBy)
            SELECT @CandidateId, value, @UpdatedBy FROM STRING_SPLIT(@Locations, ',');
        END

        -- 4. Handle Preferred Industries
        DELETE FROM Tracket_Master_CandidatePreferredIndustries WHERE CandidateId = @CandidateId;
        IF @Industries IS NOT NULL AND @Industries <> ''
        BEGIN
            INSERT INTO Tracket_Master_CandidatePreferredIndustries (CandidateId, IndustryName, CreatedBy)
            SELECT @CandidateId, value, @UpdatedBy FROM STRING_SPLIT(@Industries, ',');
        END

        -- 5. Handle Preferred Work Modes
        DELETE FROM Tracket_Master_CandidatePreferredWorkModes WHERE CandidateId = @CandidateId;
        IF @WorkModes IS NOT NULL AND @WorkModes <> ''
        BEGIN
            INSERT INTO Tracket_Master_CandidatePreferredWorkModes (CandidateId, WorkMode, CreatedBy)
            SELECT @CandidateId, value, @UpdatedBy FROM STRING_SPLIT(@WorkModes, ',');
        END

        -- 6. Handle Preferred Company Sizes
        DELETE FROM Tracket_Master_CandidatePreferredCompanySizes WHERE CandidateId = @CandidateId;
        IF @CompanySizes IS NOT NULL AND @CompanySizes <> ''
        BEGIN
            INSERT INTO Tracket_Master_CandidatePreferredCompanySizes (CandidateId, CompanySize, CreatedBy)
            SELECT @CandidateId, value, @UpdatedBy FROM STRING_SPLIT(@CompanySizes, ',');
        END

        COMMIT TRANSACTION;
        SELECT 200 AS ResultStatus, 'Interests saved successfully' AS ResultMessage;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- Procedure to Get Candidate Interests
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_CandidateInterests_GetByCandidateId]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_CandidateInterests_GetByCandidateId]
GO

CREATE PROCEDURE USP_CandidateInterests_GetByCandidateId
    @CandidateId INT
AS
BEGIN
    SET NOCOUNT ON;

    -- Table 0: Status
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

    -- Table 1: Main Interests
    SELECT * FROM Tracket_Master_CandidateInterests WHERE CandidateId = @CandidateId AND IsDeleted = 0;

    -- Table 2: Roles
    SELECT RoleName FROM Tracket_Master_CandidatePreferredRoles WHERE CandidateId = @CandidateId;

    -- Table 3: Locations
    SELECT LocationName FROM Tracket_Master_CandidatePreferredLocations WHERE CandidateId = @CandidateId;

    -- Table 4: Industries
    SELECT IndustryName FROM Tracket_Master_CandidatePreferredIndustries WHERE CandidateId = @CandidateId;

    -- Table 5: WorkModes
    SELECT WorkMode FROM Tracket_Master_CandidatePreferredWorkModes WHERE CandidateId = @CandidateId;

    -- Table 6: CompanySizes
    SELECT CompanySize FROM Tracket_Master_CandidatePreferredCompanySizes WHERE CandidateId = @CandidateId;
END
GO

-- Procedure to Get Dropdowns
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_Master_GetDropdowns]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_Master_GetDropdowns]
GO

CREATE PROCEDURE USP_Master_GetDropdowns
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
    SELECT LookupType, LookupValue FROM Tracket_Master_Lookup WHERE IsActive = 1;
END
GO
