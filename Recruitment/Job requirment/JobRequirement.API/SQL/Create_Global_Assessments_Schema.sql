IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Master_Assessment]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Tracket_Master_Assessment]
    (
        [AssessmentId] BIGINT IDENTITY(1,1) PRIMARY KEY,
        [Guid] UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
        [Title] NVARCHAR(255) NOT NULL,
        [Description] NVARCHAR(MAX) NULL,
        [DurationMinutes] INT NOT NULL DEFAULT 0,
        [PassingScore] DECIMAL(5,2) NOT NULL DEFAULT 0,
        [Status] NVARCHAR(50) NOT NULL DEFAULT 'Draft',
        [SourceModule] NVARCHAR(50) NULL,
        [IsDeleted] BIT NOT NULL DEFAULT 0,
        [CreatedBy] BIGINT NULL,
        [CreatedDate] DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        [UpdatedBy] BIGINT NULL,
        [UpdatedDate] DATETIME2 NULL,
        [CreatedFrom] NVARCHAR(100) NULL,
        [UpdatedFrom] NVARCHAR(100) NULL,
        CONSTRAINT UQ_Assessment_Guid UNIQUE NONCLUSTERED ([Guid])
    );
END
GO

IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Master_Assessment_Question]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Tracket_Master_Assessment_Question]
    (
        [QuestionId] BIGINT IDENTITY(1,1) PRIMARY KEY,
        [Guid] UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
        [AssessmentId] BIGINT NOT NULL FOREIGN KEY REFERENCES [dbo].[Tracket_Master_Assessment]([AssessmentId]),
        [QuestionText] NVARCHAR(MAX) NOT NULL,
        [QuestionType] NVARCHAR(50) NOT NULL,
        
        -- Store options in JSON. Check constraint ensures valid JSON.
        [OptionsJson] NVARCHAR(MAX) NULL CHECK (ISJSON(OptionsJson) = 1 OR OptionsJson IS NULL),
        [CorrectAnswer] NVARCHAR(MAX) NULL,
        
        [Points] DECIMAL(5,2) NOT NULL DEFAULT 1,
        [OrderNo] INT NOT NULL DEFAULT 0,
        [IsDeleted] BIT NOT NULL DEFAULT 0,
        [CreatedBy] BIGINT NULL,
        [CreatedDate] DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        [UpdatedBy] BIGINT NULL,
        [UpdatedDate] DATETIME2 NULL,
        [CreatedFrom] NVARCHAR(100) NULL,
        [UpdatedFrom] NVARCHAR(100) NULL,
        CONSTRAINT UQ_Question_Guid UNIQUE NONCLUSTERED ([Guid])
    );
END
GO

IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Master_Assessment_Attempt]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Tracket_Master_Assessment_Attempt]
    (
        [AttemptId] BIGINT IDENTITY(1,1) PRIMARY KEY,
        [Guid] UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
        [AssessmentId] BIGINT NOT NULL FOREIGN KEY REFERENCES [dbo].[Tracket_Master_Assessment]([AssessmentId]),
        [CandidateId] BIGINT NOT NULL,
        [JobId] BIGINT NULL,
        [Status] NVARCHAR(50) NOT NULL DEFAULT 'Assigned',
        [Score] DECIMAL(5,2) NULL,
        
        -- Candidate Answers in JSON. Check constraint ensures valid JSON.
        [AnswersJson] NVARCHAR(MAX) NULL CHECK (ISJSON(AnswersJson) = 1 OR AnswersJson IS NULL),
        
        [StartedAt] DATETIME2 NULL,
        [CompletedAt] DATETIME2 NULL,
        [IsDeleted] BIT NOT NULL DEFAULT 0,
        [CreatedBy] BIGINT NULL,
        [CreatedDate] DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        [UpdatedBy] BIGINT NULL,
        [UpdatedDate] DATETIME2 NULL,
        [CreatedFrom] NVARCHAR(100) NULL,
        [UpdatedFrom] NVARCHAR(100) NULL,
        CONSTRAINT UQ_Attempt_Guid UNIQUE NONCLUSTERED ([Guid])
    );
END
GO
