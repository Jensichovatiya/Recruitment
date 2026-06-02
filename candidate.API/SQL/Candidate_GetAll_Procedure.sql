USE TutorDB;
GO

CREATE OR ALTER PROCEDURE USP_Candidate_GetAll
AS
BEGIN
    SET NOCOUNT ON;

    -- Table 0: Status
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

    -- Table 1: Data with real progress/status logic
    SELECT 
        C.CandidateID,
        C.FirstName,
        C.LastName,
        C.Email,
        C.Phone,
        C.CreatedDate,
        -- Logic: Agar certificate issued hai to status 'completed' aur progress 100
        CASE 
            WHEN EXISTS (SELECT 1 FROM Tracket_Master_Certificates WHERE CandidateID = C.CandidateID) THEN 'completed'
            ELSE 'active' 
        END AS [Status],
        CASE 
            WHEN EXISTS (SELECT 1 FROM Tracket_Master_Certificates WHERE CandidateID = C.CandidateID) THEN 100
            ELSE 17 -- Default mock progress for now
        END AS Progress
    FROM Tracket_Master_Candidate C
    WHERE C.IsActive = 1 AND C.IsDeleted = 0;
END
GO
