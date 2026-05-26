USE [Job Recruitment] -- Updated to match your actual database name from appsettings.json
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE OR ALTER PROCEDURE [dbo].[Usp_AddEditAppointment]
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @AppointmentId INT,
            @GuidStr NVARCHAR(36),
            @Title NVARCHAR(255),
            @AppointmentDate NVARCHAR(100),
            @StartTime NVARCHAR(50),
            @EndTime NVARCHAR(50),
            @IsAllDay BIT,
            @IsMultiDay BIT,
            @RepeatPattern NVARCHAR(100),
            @CandidateId BIGINT,
            @JobId BIGINT,
            @Location NVARCHAR(MAX),
            @Description NVARCHAR(MAX),
            @UserActionBy NVARCHAR(100),
            @SourceFrom NVARCHAR(100) = 'Web';

    -- Parse JSON data
    SELECT
        @AppointmentId = appointmentId,
        @GuidStr = id,
        @Title = title,
        @AppointmentDate = appointmentDate,
        @StartTime = startTime,
        @EndTime = endTime,
        @IsAllDay = isAllDay,
        @IsMultiDay = isMultiDay,
        @RepeatPattern = repeatPattern,
        @CandidateId = candidateId,
        @JobId = jobId,
        @Location = location,
        @Description = description,
        @UserActionBy = userActionBy
    FROM OPENJSON(@JsonData)
    WITH (
        appointmentId INT,
        id NVARCHAR(36),
        title NVARCHAR(255),
        appointmentDate NVARCHAR(100),
        startTime NVARCHAR(50),
        endTime NVARCHAR(50),
        isAllDay BIT,
        isMultiDay BIT,
        repeatPattern NVARCHAR(100),
        candidateId BIGINT,
        jobId BIGINT,
        location NVARCHAR(MAX),
        description NVARCHAR(MAX),
        userActionBy NVARCHAR(100)
    );

    -- Safe conversion of Date
    DECLARE @FinalAppointmentDate DATETIME = TRY_CAST(@AppointmentDate AS DATETIME);
    IF @FinalAppointmentDate IS NULL SET @FinalAppointmentDate = GETDATE();

    -- Ensure CandidateId and JobId are not NULL if the table doesn't allow it
    SET @CandidateId = ISNULL(@CandidateId, 0);
    SET @JobId = ISNULL(@JobId, 0);

    -- Result table for status
    DECLARE @ResultTable TABLE (
        ResultStatus INT,
        ResultMessage NVARCHAR(MAX)
    );

    IF EXISTS (SELECT 1 FROM Tracket_Master_Appointment WHERE AppointmentId = @AppointmentId OR Guid = TRY_CAST(@GuidStr AS UNIQUEIDENTIFIER))
    BEGIN
        UPDATE Tracket_Master_Appointment
        SET 
            Title = ISNULL(@Title, Title),
            AppointmentDate = ISNULL(@FinalAppointmentDate, AppointmentDate),
            StartTime = ISNULL(@StartTime, StartTime),
            EndTime = ISNULL(@EndTime, EndTime),
            IsAllDay = ISNULL(@IsAllDay, IsAllDay),
            IsMultiDay = ISNULL(@IsMultiDay, IsMultiDay),
            RepeatPattern = ISNULL(@RepeatPattern, RepeatPattern),
            CandidateId = CASE WHEN @CandidateId > 0 THEN @CandidateId ELSE CandidateId END,
            JobId = CASE WHEN @JobId > 0 THEN @JobId ELSE JobId END,
            Location = ISNULL(@Location, Location),
            Description = ISNULL(@Description, Description),
            UpdatedBy = @UserActionBy,
            UpdatedDate = GETDATE()
        WHERE AppointmentId = @AppointmentId OR Guid = TRY_CAST(@GuidStr AS UNIQUEIDENTIFIER);

        SET @AppointmentId = (SELECT TOP 1 AppointmentId FROM Tracket_Master_Appointment WHERE AppointmentId = @AppointmentId OR Guid = TRY_CAST(@GuidStr AS UNIQUEIDENTIFIER));
        
        INSERT INTO @ResultTable (ResultStatus, ResultMessage) VALUES (200, 'Appointment updated successfully');
    END
    ELSE
    BEGIN
        DECLARE @NewGuid UNIQUEIDENTIFIER = NEWID();
        INSERT INTO Tracket_Master_Appointment (
            Guid, Title, AppointmentDate, StartTime, EndTime, IsAllDay, IsMultiDay, RepeatPattern, CandidateId, JobId, Location, Description, CreatedBy, CreatedDate, IsDeleted
        )
        VALUES (
            @NewGuid, @Title, @FinalAppointmentDate, @StartTime, @EndTime, ISNULL(@IsAllDay, 0), ISNULL(@IsMultiDay, 0), @RepeatPattern, @CandidateId, @JobId, @Location, @Description, @UserActionBy, GETDATE(), 0
        );
        SET @AppointmentId = SCOPE_IDENTITY();
        
        INSERT INTO @ResultTable (ResultStatus, ResultMessage) VALUES (201, 'Appointment created successfully');
    END

    -- Return Status Table
    SELECT * FROM @ResultTable;

    -- Return Data Table
    SELECT *, CAST(Guid AS NVARCHAR(36)) as id FROM Tracket_Master_Appointment WHERE AppointmentId = @AppointmentId;
END
GO
