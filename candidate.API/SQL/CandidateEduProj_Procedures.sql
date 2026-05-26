-- Procedures for Education
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_CandidateEducation_Add]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_CandidateEducation_Add]
GO
CREATE PROCEDURE USP_CandidateEducation_Add
    @CandidateId INT, @Degree NVARCHAR(100), @School NVARCHAR(100), @Field NVARCHAR(100) = NULL,
    @FromDate NVARCHAR(50), @ToDate NVARCHAR(50) = NULL, @IsCurrent BIT = 0, @Grade NVARCHAR(50) = NULL,
    @Description NVARCHAR(1000) = NULL, @CreatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO Tracket_Master_CandidateEducation (CandidateId, Degree, School, Field, FromDate, ToDate, IsCurrent, Grade, Description, CreatedBy)
    VALUES (@CandidateId, @Degree, @School, @Field, @FromDate, @ToDate, @IsCurrent, @Grade, @Description, @CreatedBy);
    SELECT 200 AS ResultStatus, 'Education added successfully' AS ResultMessage;
END
GO

IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_CandidateEducation_Update]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_CandidateEducation_Update]
GO
CREATE PROCEDURE USP_CandidateEducation_Update
    @EducationId INT, @Degree NVARCHAR(100), @School NVARCHAR(100), @Field NVARCHAR(100) = NULL,
    @FromDate NVARCHAR(50), @ToDate NVARCHAR(50) = NULL, @IsCurrent BIT = 0, @Grade NVARCHAR(50) = NULL,
    @Description NVARCHAR(1000) = NULL, @UpdatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE Tracket_Master_CandidateEducation SET Degree = @Degree, School = @School, Field = @Field, FromDate = @FromDate, ToDate = @ToDate, IsCurrent = @IsCurrent, Grade = @Grade, Description = @Description, UpdatedBy = @UpdatedBy, UpdatedDate = GETDATE() WHERE EducationId = @EducationId;
    SELECT 200 AS ResultStatus, 'Education updated successfully' AS ResultMessage;
END
GO

IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_CandidateEducation_Delete]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_CandidateEducation_Delete]
GO
CREATE PROCEDURE USP_CandidateEducation_Delete
    @EducationId INT, @UpdatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE Tracket_Master_CandidateEducation SET IsDeleted = 1, UpdatedBy = @UpdatedBy, UpdatedDate = GETDATE() WHERE EducationId = @EducationId;
    SELECT 200 AS ResultStatus, 'Education deleted successfully' AS ResultMessage;
END
GO

IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_CandidateEducation_GetByCandidateId]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_CandidateEducation_GetByCandidateId]
GO
CREATE PROCEDURE USP_CandidateEducation_GetByCandidateId
    @CandidateId INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
    SELECT * FROM Tracket_Master_CandidateEducation WHERE CandidateId = @CandidateId AND IsDeleted = 0;
END
GO

-- Procedures for Projects
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_CandidateProjects_Add]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_CandidateProjects_Add]
GO
CREATE PROCEDURE USP_CandidateProjects_Add
    @CandidateId INT, @Title NVARCHAR(255), @Tech NVARCHAR(255) = NULL, @Link NVARCHAR(255) = NULL,
    @CompletedOn NVARCHAR(50) = NULL, @Description NVARCHAR(1000) = NULL, @CreatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO Tracket_Master_CandidateProjects (CandidateId, Title, Tech, Link, CompletedOn, Description, CreatedBy)
    VALUES (@CandidateId, @Title, @Tech, @Link, @CompletedOn, @Description, @CreatedBy);
    SELECT 200 AS ResultStatus, 'Project added successfully' AS ResultMessage;
END
GO

IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_CandidateProjects_Update]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_CandidateProjects_Update]
GO
CREATE PROCEDURE USP_CandidateProjects_Update
    @ProjectId INT, @Title NVARCHAR(255), @Tech NVARCHAR(255) = NULL, @Link NVARCHAR(255) = NULL,
    @CompletedOn NVARCHAR(50) = NULL, @Description NVARCHAR(1000) = NULL, @UpdatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE Tracket_Master_CandidateProjects SET Title = @Title, Tech = @Tech, Link = @Link, CompletedOn = @CompletedOn, Description = @Description, UpdatedBy = @UpdatedBy, UpdatedDate = GETDATE() WHERE ProjectId = @ProjectId;
    SELECT 200 AS ResultStatus, 'Project updated successfully' AS ResultMessage;
END
GO

IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_CandidateProjects_Delete]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_CandidateProjects_Delete]
GO
CREATE PROCEDURE USP_CandidateProjects_Delete
    @ProjectId INT, @UpdatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE Tracket_Master_CandidateProjects SET IsDeleted = 1, UpdatedBy = @UpdatedBy, UpdatedDate = GETDATE() WHERE ProjectId = @ProjectId;
    SELECT 200 AS ResultStatus, 'Project deleted successfully' AS ResultMessage;
END
GO

IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_CandidateProjects_GetByCandidateId]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_CandidateProjects_GetByCandidateId]
GO
CREATE PROCEDURE USP_CandidateProjects_GetByCandidateId
    @CandidateId INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
    SELECT * FROM Tracket_Master_CandidateProjects WHERE CandidateId = @CandidateId AND IsDeleted = 0;
END
GO
