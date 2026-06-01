-- Table to track distinct candidate applications to jobs
CREATE TABLE CandidateApplication (
    ApplicationId BIGINT IDENTITY(1,1) PRIMARY KEY,
    CandidateId BIGINT NOT NULL,
    JobId BIGINT NOT NULL,
    PipelineId BIGINT NULL,
    CurrentStageId BIGINT NULL,
    Status NVARCHAR(50) DEFAULT 'Active', -- Active, Withdrawn, Rejected, Hired
    AppliedDate DATETIME DEFAULT GETUTCDATE(),
    LastUpdatedDate DATETIME DEFAULT GETUTCDATE(),
    -- Assuming foreign keys exist, comment out if they don't exactly match your schema
    -- FOREIGN KEY (CandidateId) REFERENCES Candidate(CandidateId),
    -- FOREIGN KEY (JobId) REFERENCES Jobs(JobId)
);

-- Table to track the history of stage movements
CREATE TABLE ApplicationStageHistory (
    HistoryId BIGINT IDENTITY(1,1) PRIMARY KEY,
    ApplicationId BIGINT NOT NULL,
    StageId BIGINT NOT NULL,
    EnteredAt DATETIME DEFAULT GETUTCDATE(),
    ExitedAt DATETIME NULL,
    ProcessedBy NVARCHAR(100) NULL, -- E.g. Recruiter username/ID
    Notes NVARCHAR(MAX) NULL,
    FOREIGN KEY (ApplicationId) REFERENCES CandidateApplication(ApplicationId)
);

-- Unified Activity Timeline Table for rendering events
CREATE TABLE ApplicationActivityEvent (
    EventId BIGINT IDENTITY(1,1) PRIMARY KEY,
    ApplicationId BIGINT NOT NULL,
    StageId BIGINT NOT NULL, -- The stage during which this event occurred
    EventType NVARCHAR(50) NOT NULL, -- 'System', 'RecruiterNote', 'InterviewScheduled', 'FileUploaded', 'StageChanged', 'QuizAssigned'
    EventTitle NVARCHAR(200) NOT NULL,
    EventDescription NVARCHAR(MAX) NULL,
    EventMetadata NVARCHAR(MAX) NULL, -- JSON formatted metadata (e.g., {"fileName": "resume.pdf"} or {"zoomLink": "https://..."})
    CreatedBy NVARCHAR(100) NOT NULL, -- User/Candidate/System identifier
    CreatedAt DATETIME DEFAULT GETUTCDATE(),
    IsPublic BIT DEFAULT 0, -- 0 = Private (Recruiter only), 1 = Public (Visible on Candidate Timeline)
    FOREIGN KEY (ApplicationId) REFERENCES CandidateApplication(ApplicationId)
);

-- Add indexes for better querying performance
CREATE INDEX IX_CandidateApplication_CandidateId ON CandidateApplication(CandidateId);
CREATE INDEX IX_ApplicationActivityEvent_ApplicationId ON ApplicationActivityEvent(ApplicationId);
