@echo off
sqlcmd -S localhost -d "Job Recruitment" -U sa -P sys@123 -i "d:\Maitri\Recruitment\Job requirment\JobRequirement.API\scratch\fix_career_settings_sp_v2.sql"
