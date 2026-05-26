USE [Job Recruitment]
GO

DECLARE @Json NVARCHAR(MAX) = N'{"settingsId":0,"organizationName":"TestAdd","industry":"staffing agency"}';

EXEC USP_Settings_AddEdit @JsonData = @Json;
GO
