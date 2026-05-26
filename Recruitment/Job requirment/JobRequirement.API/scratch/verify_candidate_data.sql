
UPDATE Tracket_Master_Candidate SET Rating = 4, TotalExperienceYears = 5 WHERE CandidateId = 22;
GO
SELECT CandidateId, FirstName, Rating, TotalExperienceYears FROM Tracket_Master_Candidate WHERE CandidateId = 22;
GO
