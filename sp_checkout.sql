Text                                                                                                                                                                                                                                                           
---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

                                                                                                                                                                                                                                                             
CREATE PROCEDURE [dbo].[USP_Candidate_Checkout_Process]
                                                                                                                                                                                                      
    @CandidateId INT,
                                                                                                                                                                                                                                        
    @BillingName NVARCHAR(200),
                                                                                                                                                                                                                              
    @BillingEmail NVARCHAR(200),
                                                                                                                                                                                                                             
    @BillingCountry NVARCHAR(100),
                                                                                                                                                                                                                           
    @BillingPhone NVARCHAR(20),
                                                                                                                                                                                                                              
    @BillingGstin NVARCHAR(50) = NULL,
                                                                                                                                                                                                                       
    @PaymentMethod NVARCHAR(50),
                                                                                                                                                                                                                             
    @CouponCode NVARCHAR(50) = NULL
                                                                                                                                                                                                                          
AS
                                                                                                                                                                                                                                                           
BEGIN
                                                                                                                                                                                                                                                        
    SET NOCOUNT ON;
                                                                                                                                                                                                                                          
    DECLARE @OrderNumber NVARCHAR(50) = 'ORD-' + CAST(ABS(CHECKSUM(NEWID())) % 1000000 AS NVARCHAR(50));
                                                                                                                                                     
    DECLARE @Subtotal DECIMAL(18, 2) = 0;
                                                                                                                                                                                                                    
    DECLARE @Discount DECIMAL(18, 2) = 0;
                                                                                                                                                                                                                    
    DECLARE @Tax DECIMAL(18, 2) = 0;
                                                                                                                                                                                                                         
    DECLARE @Total DECIMAL(18, 2) = 0;
                                                                                                                                                                                                                       
    DECLARE @NewOrderID INT;
                                                                                                                                                                                                                                 
    DECLARE @CandidateName NVARCHAR(200);
                                                                                                                                                                                                                    

                                                                                                                                                                                                                                                             
    BEGIN TRY
                                                                                                                                                                                                                                                
        BEGIN TRANSACTION;
                                                                                                                                                                                                                                   

                                                                                                                                                                                                                                                             
        SELECT @CandidateName = (FirstName + ' ' + ISNULL(LastName, '')) FROM Tracket_Master_Candidate WHERE CandidateId = @CandidateId;
                                                                                                                     

                                                                                                                                                                                                                                                             
        UPDATE Tracket_Master_Candidate
                                                                                                                                                                                                                      
        SET Phone = @BillingPhone,
                                                                                                                                                                                                                           
            Location = @BillingCountry,
                                                                                                                                                                                                                      
            Gstin = @BillingGstin,
                                                                                                                                                                                                                           
            UpdatedDate = GETDATE()
                                                                                                                                                                                                                          
        WHERE CandidateId = @CandidateId;
                                                                                                                                                                                                                    

                                                                                                                                                                                                                                                             
        SELECT @Subtotal = SUM(co.Price)
                                                                                                                                                                                                                     
        FROM Tracket_Master_Cart c
                                                                                                                                                                                                                           
        JOIN Tracket_Master_Course co ON c.CourseId = co.CourseID
                                                                                                                                                                                            
        WHERE c.CandidateId = @CandidateId;
                                                                                                                                                                                                                  

                                                                                                                                                                                                                                                             
        IF @CouponCode IS NOT NULL
                                                                                                                                                                                                                           
        BEGIN
                                                                                                                                                                                                                                                
            DECLARE @CouponValue DECIMAL(18, 2);
                                                                                                                                                                                                             
            DECLARE @CouponType NVARCHAR(20);
                                                                                                                                                                                                                
            DECLARE @MinOrderValue DECIMAL(18, 2);
                                                                                                                                                                                                           

                                                                                                                                                                                                                                                             
            SELECT @CouponValue = DiscountValue, @CouponType = DiscountType, @MinOrderValue = MinOrderValue
                                                                                                                                                  
            FROM Tracket_Master_Coupon
                                                                                                                                                                                                                       
            WHERE CouponCode = @CouponCode AND IsActive = 1 AND ExpiryDate >= GETDATE();
                                                                                                                                                                     

                                                                                                                                                                                                                                                             
            IF @CouponValue IS NOT NULL AND @Subtotal >= @MinOrderValue
                                                                                                                                                                                      
            BEGIN
                                                                                                                                                                                                                                            
                IF @CouponType = 'Percentage'
                                                                                                                                                                                                                
                    SET @Discount = (@Subtotal * @CouponValue) / 100;
                                                                                                                                                                                        
                ELSE
                                                                                                                                                                                                                                         
                    SET @Discount = @CouponValue;
                                                                                                                                                                                                            
            END
                                                                                                                                                                                                                                              
        END
                                                                                                                                                                                                                                                  

                                                                                                                                                                                                                                                             
        SET @Tax = ROUND((@Subtotal - @Discount) * 0.18, 2);
                                                                                                                                                                                                 
        SET @Total = (@Subtotal - @Discount) + @Tax;
                                                                                                                                                                                                         

                                                                                                                                                                                                                                                             
        INSERT INTO Tracket_Candidate_Orders (
                                                                                                                                                                                                               
            CandidateId, OrderNumber, Subtotal, Tax, TotalAmount, 
                                                                                                                                                                                           
            PaymentMethod, BillingName, BillingEmail, BillingCountry, BillingPhone, BillingGstin, Status
                                                                                                                                                     
        )
                                                                                                                                                                                                                                                    
        VALUES (
                                                                                                                                                                                                                                             
            @CandidateId, @OrderNumber, @Subtotal - @Discount, @Tax, @Total, 
                                                                                                                                                                                
            @PaymentMethod, @BillingName, @BillingEmail, @BillingCountry, @BillingPhone, @BillingGstin, 'Completed'
                                                                                                                                          
        );
                                                                                                                                                                                                                                                   

                                                                                                                                                                                                                                                             
        SET @NewOrderID = SCOPE_IDENTITY();
                                                                                                                                                                                                                  

                                                                                                                                                                                                                                                             
        INSERT INTO Tracket_Candidate_OrderItems (OrderID, CourseID, Price)
                                                                                                                                                                                  
        SELECT @NewOrderID, c.CourseID, co.Price
                                                                                                                                                                                                             
        FROM Tracket_Master_Cart c
                                                                                                                                                                                                                           
        JOIN Tracket_Master_Course co ON c.CourseId = co.CourseID
                                                                                                                                                                                            
        WHERE c.CandidateId = @CandidateId;
                                                                                                                                                                                                                  

                                                                                                                                                                                                                                                             
        INSERT INTO Tracket_Master_Enrollment (TutorID, CourseID, StudentID, Progress, CreatedDate)
                                                                                                                                                          
        SELECT ISNULL(TRY_CAST(co.CreatedBy AS INT), 0), c.CourseId, @CandidateId, 0, GETDATE()
                                                                                                                                                              
        FROM Tracket_Master_Cart c
                                                                                                                                                                                                                           
        JOIN Tracket_Master_Course co ON c.CourseId = co.CourseID
                                                                                                                                                                                            
        WHERE c.CandidateId = @CandidateId
                                                                                                                                                                                                                   
        AND NOT EXISTS (SELECT 1 FROM Tracket_Master_Enrollment WHERE StudentID = @CandidateId AND CourseID = c.CourseId);
                                                                                                                                   

                                                                                                                                                                                                                                                             
        INSERT INTO Tracket_Master_Transaction (TutorID, TxnCode, CourseName, StudentName, Amount, Fee, NetAmount, CreatedDate, IsDeleted)
                                                                                                                   
        SELECT 
                                                                                                                                                                                                                                              
            ISNULL(TRY_CAST(co.CreatedBy AS INT), 1),
                                                                                                                                                                                                        
            'TX-' + @OrderNumber,
                                                                                                                                                                                                                            
            co.CourseTitle, 
                                                                                                                                                                                                                                 
            @CandidateName,
                                                                                                                                                                                                                                  
            co.Price,
                                                                                                                                                                                                                                        
            co.Price * 0.30,  -- Platform fee (30%) - positive value
                                                                                                                                                                                                                            
            co.Price - (co.Price * 0.30),
                                                                                                                                                                                                                    
            GETDATE(),
                                                                                                                                                                                                                                       
            0
                                                                                                                                                                                                                                                
        FROM Tracket_Master_Cart c
                                                                                                                                                                                                                           
        JOIN Tracket_Master_Course co ON c.CourseId = co.CourseID
                                                                                                                                                                                            
        WHERE c.CandidateId = @CandidateId;
                                                                                                                                                                                                                  

                                                                                                                                                                                                                                                             
        -- Clear Cart
                                                                                                                                                                                                                                        
        DELETE FROM Tracket_Master_Cart WHERE CandidateId = @CandidateId;
                                                                                                                                                                                    

                                                                                                                                                                                                                                                             
        COMMIT TRANSACTION;
                                                                                                                                                                                                                                  

                                                                                                                                                                                                                                                             
        SELECT 200 AS ResultStatus, 'Checkout completed successfully' AS ResultMessage, @OrderNumber AS OrderNumber;
                                                                                                                                         

                                                                                                                                                                                                                                                             
    END TRY
                                                                                                                                                                                                                                                  
    BEGIN CATCH
                                                                                                                                                                                                                                              
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
                                                                                                                                                                                                             
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
                                                                                                                                                                                        
    END CATCH
                                                                                                                                                                                                                                                
END
                                                                                                                                                                                                                                                          
