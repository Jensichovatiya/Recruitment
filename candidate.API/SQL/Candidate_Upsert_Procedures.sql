-- Procedure to Save Experience (Add/Update)
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_CandidateExperience_Save]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_CandidateExperience_Save]
GO

CREATE PROCEDURE USP_CandidateExperience_Save
    @ExperienceId INT,
    @CandidateId INT,
    @Role NVARCHAR(100),
    @Company NVARCHAR(100),
    @FromDate NVARCHAR(50),
    @ToDate NVARCHAR(50) = NULL,
    @IsCurrent BIT = 0,
    @Description NVARCHAR(1000) = NULL,
    @UpdatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF @ExperienceId = 0
    BEGIN
        INSERT INTO Tracket_Master_CandidateExperience (CandidateId, Role, Company, FromDate, ToDate, IsCurrent, Description, CreatedBy)
        VALUES (@CandidateId, @Role, @Company, @FromDate, @ToDate, @IsCurrent, @Description, @UpdatedBy);

        SELECT 200 AS ResultStatus, 'Experience added successfully' AS ResultMessage;
    END
    ELSE
    BEGIN
        IF EXISTS (SELECT 1 FROM Tracket_Master_CandidateExperience WHERE ExperienceId = @ExperienceId)
        BEGIN
            UPDATE Tracket_Master_CandidateExperience
            SET 
                Role = @Role,
                Company = @Company,
                FromDate = @FromDate,
                ToDate = @ToDate,
                IsCurrent = @IsCurrent,
                Description = @Description,
                UpdatedBy = @UpdatedBy,
                UpdatedDate = GETDATE()
            WHERE ExperienceId = @ExperienceId;

            SELECT 200 AS ResultStatus, 'Experience updated successfully' AS ResultMessage;
        END
        ELSE
        BEGIN
            SELECT 400 AS ResultStatus, 'Experience not found' AS ResultMessage;
        END
    END
END
GO

-- Procedure to Save Education (Add/Update)
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_CandidateEducation_Save]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_CandidateEducation_Save]
GO

CREATE PROCEDURE USP_CandidateEducation_Save
    @EducationId INT,
    @CandidateId INT,
    @Degree NVARCHAR(100),
    @School NVARCHAR(100),
    @Field NVARCHAR(100) = NULL,
    @FromDate NVARCHAR(50),
    @ToDate NVARCHAR(50) = NULL,
    @IsCurrent BIT = 0,
    @Grade NVARCHAR(50) = NULL,
    @Description NVARCHAR(1000) = NULL,
    @UpdatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF @EducationId = 0
    BEGIN
        INSERT INTO Tracket_Master_CandidateEducation (CandidateId, Degree, School, Field, FromDate, ToDate, IsCurrent, Grade, Description, CreatedBy)
        VALUES (@CandidateId, @Degree, @School, @Field, @FromDate, @ToDate, @IsCurrent, @Grade, @Description, @UpdatedBy);

        SELECT 200 AS ResultStatus, 'Education added successfully' AS ResultMessage;
    END
    ELSE
    BEGIN
        IF EXISTS (SELECT 1 FROM Tracket_Master_CandidateEducation WHERE EducationId = @EducationId)
        BEGIN
            UPDATE Tracket_Master_CandidateEducation
            SET 
                Degree = @Degree,
                School = @School,
                Field = @Field,
                FromDate = @FromDate,
                ToDate = @ToDate,
                IsCurrent = @IsCurrent,
                Grade = @Grade,
                Description = @Description,
                UpdatedBy = @UpdatedBy,
                UpdatedDate = GETDATE()
            WHERE EducationId = @EducationId;

            SELECT 200 AS ResultStatus, 'Education updated successfully' AS ResultMessage;
        END
        ELSE
        BEGIN
            SELECT 400 AS ResultStatus, 'Education not found' AS ResultMessage;
        END
    END
END
GO

-- Procedure to Save Project (Add/Update)
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_CandidateProjects_Save]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_CandidateProjects_Save]
GO

CREATE PROCEDURE USP_CandidateProjects_Save
    @ProjectId INT,
    @CandidateId INT,
    @Title NVARCHAR(255),
    @Tech NVARCHAR(255) = NULL,
    @Link NVARCHAR(255) = NULL,
    @CompletedOn NVARCHAR(50) = NULL,
    @Description NVARCHAR(1000) = NULL,
    @UpdatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF @ProjectId = 0
    BEGIN
        INSERT INTO Tracket_Master_CandidateProjects (CandidateId, Title, Tech, Link, CompletedOn, Description, CreatedBy)
        VALUES (@CandidateId, @Title, @Tech, @Link, @CompletedOn, @Description, @UpdatedBy);

        SELECT 200 AS ResultStatus, 'Project added successfully' AS ResultMessage;
    END
    ELSE
    BEGIN
        IF EXISTS (SELECT 1 FROM Tracket_Master_CandidateProjects WHERE ProjectId = @ProjectId)
        BEGIN
            UPDATE Tracket_Master_CandidateProjects
            SET 
                Title = @Title,
                Tech = @Tech,
                Link = @Link,
                CompletedOn = @CompletedOn,
                Description = @Description,
                UpdatedBy = @UpdatedBy,
                UpdatedDate = GETDATE()
            WHERE ProjectId = @ProjectId;

            SELECT 200 AS ResultStatus, 'Project updated successfully' AS ResultMessage;
        END
        ELSE
        BEGIN
            SELECT 400 AS ResultStatus, 'Project not found' AS ResultMessage;
        END
    END
END
GO
