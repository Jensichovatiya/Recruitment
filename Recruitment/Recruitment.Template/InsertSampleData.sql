SET QUOTED_IDENTIFIER ON
GO

-- Sample data for Rahul Sharma (CandidateId 43)

-- 1. Experience Details
INSERT INTO Tracket_Master_CandidateExperience_Details (CandidateId, JobTitle, Company, FromDate, ToDate, IsCurrent, Description, IsDeleted, CreatedBy, CreatedDate, CreatedFrom)
VALUES (43, '.NET Developer', 'Tech Solutions Pvt Ltd', '2020-01-01', '2022-12-31', 0, 'Worked on various enterprise applications.', 0, 'Admin', GETDATE(), 'Manual');

INSERT INTO Tracket_Master_CandidateExperience_Details (CandidateId, JobTitle, Company, FromDate, ToDate, IsCurrent, Description, IsDeleted, CreatedBy, CreatedDate, CreatedFrom)
VALUES (43, 'Senior Software Engineer', 'Global Systems', '2023-01-01', NULL, 1, 'Currently leading the backend team.', 0, 'Admin', GETDATE(), 'Manual');

-- 2. Education Details
INSERT INTO Tracket_Master_CandidateEducation_Details (CandidateId, InstitutionName, Degree, FieldOfStudy, StartDate, EndDate, IsCurrentlyStudying, Grade, IsDeleted, CreatedBy, CreatedDate, CreatedFrom)
VALUES (43, 'IIT Bombay', 'B.Tech', 'Computer Science', '2015-07-01', '2019-06-30', 0, '8.5 CGPA', 0, 'Admin', GETDATE(), 'Manual');

-- 3. Pipeline History (Stages)
INSERT INTO Tracket_Master_CandidateStage (CandidateId, StageId, IsCurrent, IsDeleted, CreatedBy, CreatedDate, CreatedFrom)
VALUES (43, 1, 0, 0, 'Admin', DATEADD(HOUR, -24, GETDATE()), 'System');

INSERT INTO Tracket_Master_CandidateStage (CandidateId, StageId, IsCurrent, IsDeleted, CreatedBy, CreatedDate, CreatedFrom)
VALUES (43, 2, 0, 0, 'Admin', DATEADD(HOUR, -20, GETDATE()), 'System');

INSERT INTO Tracket_Master_CandidateStage (CandidateId, StageId, IsCurrent, IsDeleted, CreatedBy, CreatedDate, CreatedFrom)
VALUES (43, 4, 1, 0, 'Admin', DATEADD(HOUR, -2, GETDATE()), 'System');

-- 4. Interviews
INSERT INTO Tracket_Master_Interview (Title, InterviewDate, StartTime, EndTime, CandidateId, Location, Description, IsDeleted, CreatedBy, CreatedDate, CreatedFrom)
VALUES ('Technical Interview 1', DATEADD(DAY, 1, CAST(GETDATE() AS DATE)), '10:00 AM', '11:00 AM', 43, 'Office - Conference Room A', 'Discussion on System Design and .NET Core', 0, 1, GETDATE(), 'Manual');

INSERT INTO Tracket_Master_Interview (Title, InterviewDate, StartTime, EndTime, CandidateId, Location, Description, IsDeleted, CreatedBy, CreatedDate, CreatedFrom)
VALUES ('Technical Interview 2', DATEADD(DAY, 3, CAST(GETDATE() AS DATE)), '02:00 PM', '03:00 PM', 43, 'Online - Zoom', 'Live Coding Round', 0, 1, GETDATE(), 'Manual');

GO
