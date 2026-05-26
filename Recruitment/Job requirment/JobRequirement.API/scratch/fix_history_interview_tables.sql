
-- Fix Tracket_Master_Onboarding (Evaluation History)
IF EXISTS (SELECT 1 FROM sys.tables WHERE name = 'Tracket_Master_Onboarding')
BEGIN
    IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_Onboarding') AND name = 'StageName')
        ALTER TABLE Tracket_Master_Onboarding ADD StageName NVARCHAR(100);
    
    IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_Onboarding') AND name = 'ProcessedBy')
        ALTER TABLE Tracket_Master_Onboarding ADD ProcessedBy NVARCHAR(100);
    
    IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_Onboarding') AND name = 'Feedback')
        ALTER TABLE Tracket_Master_Onboarding ADD Feedback NVARCHAR(MAX);
    
    IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_Onboarding') AND name = 'StatusRating')
        ALTER TABLE Tracket_Master_Onboarding ADD StatusRating INT DEFAULT 0;
    
    IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_Onboarding') AND name = 'Timestamp')
        ALTER TABLE Tracket_Master_Onboarding ADD Timestamp DATETIME DEFAULT GETDATE();
END

-- Fix Tracket_Master_Interview
IF EXISTS (SELECT 1 FROM sys.tables WHERE name = 'Tracket_Master_Interview')
BEGIN
    IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_Interview') AND name = 'InterviewerName')
        ALTER TABLE Tracket_Master_Interview ADD InterviewerName NVARCHAR(200);
    
    IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_Interview') AND name = 'StartTime')
        ALTER TABLE Tracket_Master_Interview ADD StartTime DATETIME;
    
    IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_Interview') AND name = 'Location')
        ALTER TABLE Tracket_Master_Interview ADD Location NVARCHAR(200);
    
    IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_Interview') AND name = 'IsFeedbackSubmitted')
        ALTER TABLE Tracket_Master_Interview ADD IsFeedbackSubmitted BIT DEFAULT 0;
END

-- Also check Tracket_Master_PipelineStage
IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'Tracket_Master_PipelineStage')
BEGIN
    CREATE TABLE Tracket_Master_PipelineStage (
        PipelineId INT PRIMARY KEY IDENTITY(1,1),
        StageName NVARCHAR(100)
    );
END
GO
