@echo off
sqlcmd -S localhost -d "Job Recruitment" -U sa -P sys@123 -Q "IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetCareerSiteJobs]') AND type in (N'P', N'PC')) DROP PROCEDURE [dbo].[USP_GetCareerSiteJobs]"
sqlcmd -S localhost -d "Job Recruitment" -U sa -P sys@123 -i "d:\Maitri\Recruitment\Job requirment\JobRequirement.API\scratch\fix_career_site_jobs_sp_v3.sql"
