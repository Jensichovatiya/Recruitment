-- Create Table for Event Categories
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Master_EventCategories]') AND type in (N'U'))
BEGIN
    CREATE TABLE Tracket_Master_EventCategories (
        CategoryId NVARCHAR(50) PRIMARY KEY,
        CategoryName NVARCHAR(100) NOT NULL,
        Color NVARCHAR(20) NOT NULL
    );

    -- Insert default categories matching the UI
    INSERT INTO Tracket_Master_EventCategories (CategoryId, CategoryName, Color)
    VALUES 
    ('interview', 'Interview', '#3b82f6'),
    ('appointment', 'Appointment', '#8b5cf6'),
    ('todo', 'Todo', '#f59e0b'),
    ('onboarding', 'Onboarding', '#10b981'),
    ('deadline', 'Deadline', '#ef4444'),
    ('meeting', 'Meeting', '#ec4899');
END

-- Create Table for Calendar Events
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Master_CalendarEvents]') AND type in (N'U'))
BEGIN
    CREATE TABLE Tracket_Master_CalendarEvents (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        EventTitle NVARCHAR(200) NOT NULL,
        StartTime DATETIME NOT NULL,
        EndTime DATETIME NULL,
        Category NVARCHAR(50) NOT NULL,
        Color NVARCHAR(20) NULL,
        Description NVARCHAR(MAX) NULL,
        AllDay BIT NULL,
        CandidateId BIGINT NULL,
        JobId BIGINT NULL,
        CreatedBy NVARCHAR(100) NULL,
        CreatedDate DATETIME DEFAULT GETDATE()
    );
END
GO

-- 1. SP to get categories for dropdown
CREATE OR ALTER PROCEDURE usp_GetEventCategories
AS
BEGIN
    SELECT CategoryId, CategoryName, Color FROM Tracket_Master_EventCategories;
END
GO

-- 2. SP to get events
CREATE OR ALTER PROCEDURE usp_GetCalendarEvents
    @StartDate DATETIME2,
    @EndDate DATETIME2,
    @Categories NVARCHAR(MAX) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    -- Table 0: Status
    SELECT 200 AS ResultStatus, 'Events fetched successfully' AS ResultMessage;

    -- Table 1: Data
    SELECT 
        Id,
        EventTitle,
        StartTime,
        EndTime,
        Category,
        Color,
        Description,
        AllDay
    FROM Tracket_Master_CalendarEvents
    WHERE StartTime <= @EndDate 
      AND (EndTime >= @StartDate OR (EndTime IS NULL AND StartTime >= @StartDate))
      AND (@Categories IS NULL OR Category IN (SELECT value FROM STRING_SPLIT(@Categories, ',')));
END
GO

-- 3. SP to save event
CREATE OR ALTER PROCEDURE usp_SaveCalendarEvent
    @Category NVARCHAR(50),
    @Title NVARCHAR(200),
    @StartDateTime DATETIME2,
    @EndDateTime DATETIME2,
    @Description NVARCHAR(MAX) = NULL,
    @AllDay BIT,
    @CandidateId BIGINT = NULL,
    @JobId BIGINT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    -- Get color from category automatically
    DECLARE @Color NVARCHAR(20);
    SELECT @Color = Color FROM Tracket_Master_EventCategories WHERE CategoryId = @Category;

    INSERT INTO Tracket_Master_CalendarEvents 
    (Category, EventTitle, StartTime, EndTime, Description, AllDay, CandidateId, JobId, Color)
    VALUES 
    (@Category, @Title, @StartDateTime, @EndDateTime, @Description, @AllDay, @CandidateId, @JobId, @Color);

    -- Return status expected by C# line 132
    SELECT 200 AS StatusCode, 'Event saved successfully' AS Message;
END
GO

-- 4. SP to update event
CREATE OR ALTER PROCEDURE usp_UpdateCalendarEvent
    @FullId NVARCHAR(50),
    @Title NVARCHAR(200),
    @StartDateTime DATETIME2,
    @EndDateTime DATETIME2,
    @Description NVARCHAR(MAX) = NULL,
    @AllDay BIT,
    @CandidateId BIGINT = NULL,
    @JobId BIGINT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Id INT = TRY_CAST(@FullId AS INT);

    UPDATE Tracket_Master_CalendarEvents
    SET 
        EventTitle = @Title,
        StartTime = @StartDateTime,
        EndTime = @EndDateTime,
        Description = @Description,
        AllDay = @AllDay,
        CandidateId = @CandidateId,
        JobId = @JobId
    WHERE Id = @Id;

    SELECT 200 AS StatusCode, 'Event updated successfully' AS Message;
END
GO
