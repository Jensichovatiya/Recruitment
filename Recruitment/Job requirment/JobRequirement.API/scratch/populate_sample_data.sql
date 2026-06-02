
-- Update Candidate Basic Info
UPDATE Tracket_Master_Candidate
SET 
    Gender = 'Male',
    DateOfBirth = '1995-08-20',
    Address = '123 Tech Avenue, Silicon Valley',
    City = 'San Francisco',
    State = 'California',
    ZipCode = '94105',
    Country = 'USA',
    ExpectedSalary = 95000,
    CurrentSalary = 80000,
    Notes = 'Expert in React and Node.js with a strong background in SQL database design.',
    ReferredBy = 'Sarah Jenkins',
    AgencyName = 'Global Talent Inc.',
    Tags = 'React, Node.js, SQL, TypeScript'
WHERE CandidateId = 22;

-- Experience
IF EXISTS (SELECT 1 FROM sys.tables WHERE name = 'Tracket_Master_CandidateExperience_Details')
BEGIN
    DELETE FROM Tracket_Master_CandidateExperience_Details WHERE CandidateId = 22;
    INSERT INTO Tracket_Master_CandidateExperience_Details (CandidateId, JobTitle, Company, FromDate, ToDate, IsCurrent, Description, CreatedBy, CreatedDate, CreatedFrom)
    VALUES (22, 'Senior Software Engineer', 'Tech Solutions Corp', '2021-03-01', NULL, 1, 'Leading a team of developers building a modern recruitment platform.', 'Admin', GETDATE(), 'Manual');
END

-- Education
IF EXISTS (SELECT 1 FROM sys.tables WHERE name = 'Tracket_Master_CandidateEducation_Details')
BEGIN
    DELETE FROM Tracket_Master_CandidateEducation_Details WHERE CandidateId = 22;
    INSERT INTO Tracket_Master_CandidateEducation_Details (CandidateId, InstitutionName, Degree, FieldOfStudy, StartDate, EndDate, IsCurrentlyStudying, Grade, CreatedBy, CreatedDate, CreatedFrom)
    VALUES (22, 'University of Tech', 'B.S.', 'Computer Science', '2014-09-01', '2018-05-30', 0, 'A', 'Admin', GETDATE(), 'Manual');
END
GO
