
from rest_framework.views import APIView
from . models import *
from . serializer import *
from . database import *
from . schedule import *
from . emailsender import *
from rest_framework.response import Response
from django.contrib.auth import login, logout
from rest_framework.authentication import SessionAuthentication
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status
from . validations import *
from datetime import datetime
from .utils import *
import datetime as dt
import calendar


OTPCodes = [] # Backend storage of OTPCodes
ResetPasswordCodes = [] # Backend storage of ResetPasswordCodes

class UserLogin(APIView): # User Login
    permission_classes = () # Allows anyone to make a POST request
    authentication_classes = (SessionAuthentication,)
    def post(self, request):
        user = None
        if not request.user.is_anonymous: # If user is already logged in
            user = IsStayLoggedInEnabled(request)

        if not user: # If user isn't logged in, check if their login is valid
            user = IsLoginValid(request)

        if user: # If user is logged in, send back response with data
            setPassword, isManager, twoFA, name = LoginUser(request, user)
            return Response({"isManager": isManager, "setPassword": setPassword, "twoFA": twoFA, "name": name}, status=status.HTTP_200_OK)
        
        return Response({}, status=status.HTTP_400_BAD_REQUEST)

class UserLogout(APIView): # Log user out
    def post(self, request):
        logout(request)
        return Response(status=status.HTTP_200_OK)


class UserView(APIView): # Manager/employee
    permission_classes = (permissions.IsAuthenticated,)
    authentication_classes = (SessionAuthentication,)
    def get(self, request): # Returns user data
        serializer = UserSerializer(request.user)
        return Response({'user': serializer.data}, status=status.HTTP_200_OK)

class YummiesAddOrEditEmployee(APIView): # Manager only
    permission_classes = (permissions.IsAuthenticated,) # Must be logged in to make a request
    authentication_classes = (SessionAuthentication,)
    def post(self, request):
        _, isManager, _ = IsValidEmployeeAndManager(request.user)
        if isManager:  # Must be a manager to add/edit employee
            data = request.data
            validatedEmployeeData, errorMsg, isEditing = ValidateAddEmployeeData(data) # Validates employee data
            if validatedEmployeeData: 

                if not isEditing: # Creates employee
                    errorMsg = CreateEmployee(data)
                else: # Edits existing employe
                    errorMsg = EditEmployee(data)

                if errorMsg:
                    # Sends error to user
                    return Response({errorMsg}, status=status.HTTP_400_BAD_REQUEST)
                else:
                    # Employee added/edited
                    return Response({}, status=status.HTTP_200_OK)
            return Response({errorMsg}, status=status.HTTP_400_BAD_REQUEST)
        return Response({}, status=status.HTTP_401_UNAUTHORIZED)
        
    

class YummiesRemoveEmployee(APIView): # Manager only
    permission_classes = (permissions.IsAuthenticated,)  # Must be logged in to make a request
    authentication_classes = (SessionAuthentication,)
    def post(self, request):
        _, isManager, _ = IsValidEmployeeAndManager(request.user)
        if isManager:  # Must be Manager
            data = request.data
            if (data["employeeId"]):
                # Deletes employee if employeeId exists
                DeleteEmployee(data["employeeId"])
                return Response({}, status=status.HTTP_200_OK)
            return Response({"No employee id provided. Try again"}, status=status.HTTP_400_BAD_REQUEST)
        return Response({""}, status=status.HTTP_401_UNAUTHORIZED)
    
class YummiesRemoveLocation(APIView): # Manager only
    permission_classes = (permissions.IsAuthenticated,) # Must be logged in to make a request
    authentication_classes = (SessionAuthentication,)
    def post(self, request):
        _, isManager, _ = IsValidEmployeeAndManager(request.user)
        if isManager:  # Must be Manager to make a request
            data = request.data
            if (data["locationId"]):
                # Deletes location if locationId exists
                DeleteLocation(data["locationId"])
                return Response({}, status=status.HTTP_200_OK)
            return Response({"Invalid location ID. Try again."}, status=status.HTTP_400_BAD_REQUEST)
        return Response({""}, status=status.HTTP_401_UNAUTHORIZED)
        
        
        
        
class YummiesAddLocation(APIView): # Manager only
    permission_classes = (permissions.IsAuthenticated,) # Must be logged in to make a request
    authentication_classes = (SessionAuthentication,)
    def post(self, request):

        _, isManager, _ = IsValidEmployeeAndManager(request.user)
        if isManager: # Must be manager
            data = request.data
            validData, errorMsg = ValidateAddLocationData(data) # Validates location data
            if validData:
                # Creates location
                CreateLocation(data)
                return Response({}, status=status.HTTP_200_OK)
            # Returns error message
            return Response({errorMsg}, status=status.HTTP_400_BAD_REQUEST)
        return Response({}, status=status.HTTP_401_UNAUTHORIZED)
    

class YummiesGetLocations(APIView): # Manager only
    permission_classes = (permissions.IsAuthenticated,) # Must be logged in to make a request
    authentication_classes = (SessionAuthentication,)
    def get(self, request):
        _, isManager, _ = IsValidEmployeeAndManager(request.user)
        if isManager: # Must be manager
            # Gets all locations
            locations = YummiesLocations.objects.all()
            formattedLocations = []
            # Returns locations in correct format
            for location in locations:
                formattedLocations.append({ "label": location.locationName, "value": location.locationId })
            
            return Response(formattedLocations , status=status.HTTP_200_OK)
        return Response({}, status=status.HTTP_401_UNAUTHORIZED)

class YummiesGetEmployeesWithLocations(APIView): # Manager only
    permission_classes = (permissions.IsAuthenticated,)  # Must be logged in to make a request
    authentication_classes = (SessionAuthentication,)
    def get(self, request):
        _, isManager, employee = IsValidEmployeeAndManager(request.user)
        if isManager: # Must be manager
            returnedEmployees = []
            locationId = self.request.GET.get('locationid')
            employeeLocationData = YummiesEmployeeLocations.objects.filter(locationId_id=locationId)
            # Gets all employees at location
            if employeeLocationData.exists():
                # Returns employees in correct format
                for empLocData in employeeLocationData:
                    employee = empLocData.employeeId # Employee ID
                    locations = GetAllLocationsEmployeeWorksAt(employee) # Get all their locations
                    skills = GetAllEmployeeSkills(employee) # Get all their skills
                    returnedEmployees.append({ "name": employee.firstName, "address": employee.address, "phoneNumber": employee.phoneNumber, "email": employee.email, "dob": employee.dob, "locations": locations, "skills": skills,  "isManager": employee.isManager,  "employeeId": employee.employeeId})
                
            return Response(returnedEmployees, status=status.HTTP_200_OK)
        return Response({}, status=status.HTTP_401_UNAUTHORIZED)
        
    
class YummiesGetEmployees(APIView): # Manager only
    permission_classes = (permissions.IsAuthenticated,)  # Must be logged in to make a request
    authentication_classes = (SessionAuthentication,)
    def get(self, request):
        _, isManager, employee = IsValidEmployeeAndManager(request.user)
        if isManager: # Must be a manager
            returnedEmployees = []
            # Gets all employees
            employees = YummiesEmployees.objects.all()
            # Returns employees in correct format
            for employee in employees:
                    returnedEmployees.append({ "label": employee.firstName, "value": employee.employeeId, "phoneNumber": employee.phoneNumber})
                
            return Response(returnedEmployees, status=status.HTTP_200_OK)
        return Response({}, status=status.HTTP_401_UNAUTHORIZED)

class YummiesGetManagers(APIView): # Employee only
    permission_classes = (permissions.IsAuthenticated,)  # Must be logged in to make a request
    authentication_classes = (SessionAuthentication,)
    def get(self, request):
        _, isManager, _ = IsValidEmployeeAndManager(request.user)
        if not isManager: # Employees only
            managersData = []
            # Gets only managers from employees table
            managers = YummiesEmployees.objects.filter(isManager=True)
            if managers.exists():
                # Formats all manager data
                for manager in managers:
                    managersData.append({"name": manager.firstName, "employeeId": manager.employeeId})

                return Response(managersData, status=status.HTTP_200_OK)
            return Response({"Unable to fetch managers. Try again"}, status=status.HTTP_400_BAD_REQUEST)
        return Response({}, status=status.HTTP_401_UNAUTHORIZED)

    

class YummiesGetRotaForLocationInMonth(APIView): # Manager only
    permission_classes = (permissions.IsAuthenticated,)  # Must be logged in to make a request
    authentication_classes = (SessionAuthentication,)
    def get(self, request):
        _, isManager, _ = IsValidEmployeeAndManager(request.user)
        if isManager: # Must be a manager
            currentDate = datetime.now()
            locationId = int(self.request.GET.get('locationId'))
            currentMonth = int(self.request.GET.get('month'))
            currentYear = currentDate.year
            daysInMonth = calendar.monthrange(currentYear, currentMonth)[1]

            rota = []
            for day in range(1, daysInMonth + 1): # Last value is not inclusive therefore +1 acts as inclusive
                formattedDate = dt.date(currentYear, currentMonth, day).strftime("%Y-%m-%d")
                # Gets rotaData for that date
                rotaData = GetRotaInformationForDate(formattedDate, locationId)
                if rotaData != None:
                    # Adds it to the array
                    rota.append([day, rotaData])
            return Response(rota, status=status.HTTP_200_OK)
        return Response({}, status=status.HTTP_401_UNAUTHORIZED)
        
    
class YummiesGetRotaForEmployeeInMonth(APIView): # Employee only
    permission_classes = (permissions.IsAuthenticated,)  # Must be logged in to make a request
    authentication_classes = (SessionAuthentication,)
    def get(self, request):
        
        _, isManager, employee = IsValidEmployeeAndManager(request.user)
        if not isManager: # Employees only
            currentDate = datetime.now()
            currentMonth = int(self.request.GET.get('month'))
            currentYear = currentDate.year
            daysInMonth = calendar.monthrange(currentYear, currentMonth)[1]

            rota = []
            for day in range(1, daysInMonth + 1): # Last value is not inclusive therefore +1 acts as inclusive
                formattedDate = dt.date(currentYear, currentMonth, day).strftime("%Y-%m-%d")
                rotaData = GetRotaInformationForEmployeeOnDate(formattedDate, employee.employeeId)
                # Returns rota data for that employee on a certain day
                if rotaData != None:
                    # Adds it to the array
                    rota.append([day, rotaData])
            return Response(rota, status=status.HTTP_200_OK) 
        return Response({}, status=status.HTTP_401_UNAUTHORIZED)
    
    
    
class YummiesAddEmployeeToDay(APIView): # Manager only
    permission_classes = (permissions.IsAuthenticated,)
    authentication_classes = (SessionAuthentication,)
    def post(self, request):
        _, isManager, _ = IsValidEmployeeAndManager(request.user)
        if isManager: # Must be a manager
            try:
                day, month, year = request.data["day"], request.data["month"], request.data["year"]
                date = dt.datetime(year, month, day).strftime("%Y-%m-%d")
                # Checks that employee is not working somewhere else on that day
                if not YummiesRota.objects.filter(date=date, employeeId_id=request.data["employeeId"]).exists():
                    # Adds them to the rota
                    AddEmployeeToRota(request.data["locationId"], request.data["employeeId"], date)
                    return Response({}, status=status.HTTP_200_OK)
                return Response({}, status=status.HTTP_400_BAD_REQUEST)
            except:
                return Response({}, status=status.HTTP_400_BAD_REQUEST)
        return Response({}, status=status.HTTP_401_UNAUTHORIZED) 

class YummiesRemoveEmployeeFromDay(APIView): # Manager only
    permission_classes = (permissions.IsAuthenticated,) # Must be logged in to make a request
    authentication_classes = (SessionAuthentication,)
    def post(self, request):
        _, isManager, _ = IsValidEmployeeAndManager(request.user)
        if isManager: # Must be a manager
            try:
                day, month, year = request.data["day"], request.data["month"], request.data["year"]
                date = dt.datetime(year, month, day).strftime("%Y-%m-%d")
                rotaObject = YummiesRota.objects.filter(date=date, employeeId_id=request.data["employeeId"])
                # Checks if employee was working that day
                if rotaObject.exists():
                    # Deletes them from rota
                    rotaObject.delete()
                    return Response({}, status=status.HTTP_200_OK)
                return Response({}, status=status.HTTP_400_BAD_REQUEST)
            except:
                return Response({}, status=status.HTTP_400_BAD_REQUEST)
        return Response({}, status=status.HTTP_401_UNAUTHORIZED) 
        
class YummiesRegenerateRota(APIView): # Manager only
    permission_classes = (permissions.IsAuthenticated,) # Must be logged in to make a request
    authentication_classes = (SessionAuthentication,)
    def post(self, request):
        _, isManager, _ = IsValidEmployeeAndManager(request.user)
        if isManager: # Must be a manager
            # try:
                month, locationId = request.data["month"], request.data["locationId"]
                # Regenerates rota
                RegenerateSchedule(locationId, month)
                return Response({}, status=status.HTTP_200_OK)
            # except:
                # return Response({}, status=status.HTTP_400_BAD_REQUEST)
        return Response({}, status=status.HTTP_401_UNAUTHORIZED) 
            
    
class YummiesRequestHoliday(APIView): # Employee only
    permission_classes = (permissions.IsAuthenticated,) # Must be logged in to make a request
    authentication_classes = (SessionAuthentication,)

    def post(self, request):
        _, isManager, employee = IsValidEmployeeAndManager(request.user)
        if not isManager: # Employee only
            validated, error = ValidateRequestHolidayData(request.data)
            if not validated:
                # Returns error if not validated with the issue
                return Response({error}, status=status.HTTP_400_BAD_REQUEST)
            # Adds a holiday request
            AddHolidayRequest(employee, request.data["startDate"], request.data["endDate"], request.data["reason"])
            return Response({}, status=status.HTTP_200_OK)
        return Response({}, status=status.HTTP_401_UNAUTHORIZED)
    
class YummiesGetRequestedHoliday(APIView): # Employee only
    permission_classes = (permissions.IsAuthenticated,)
    authentication_classes = (SessionAuthentication,)

    def get(self, request):
        _, isManager, employee = IsValidEmployeeAndManager(request.user)
        if not isManager: # Employee only
            # Gets their requested holidays
            holidays = GetRequestedHolidays(employee.employeeId)
            return Response(holidays, status=status.HTTP_200_OK)
        return Response({}, status=status.HTTP_401_UNAUTHORIZED)


class YummiesDeleteHolidayRequest(APIView): # Employee only
    permission_classes = (permissions.IsAuthenticated,) # Must be logged in to make a request
    authentication_classes = (SessionAuthentication,)

    def post(self, request):
        _, isManager, employee = IsValidEmployeeAndManager(request.user)
        if not isManager: # Must be an employee
            # Performs validation
            if not request.data:
                return Response({"Data sent incorrectly. Try again"}, status=status.HTTP_400_BAD_REQUEST)
            if not request.data["reqHolidayId"]:
                return Response({"Request holiday ID not found. Try again"}, status=status.HTTP_400_BAD_REQUEST)
            
            # Deletes the holiday request
            DeleteHolidayRequest(employee.employeeId, request.data["reqHolidayId"])
            return Response({}, status=status.HTTP_200_OK)
        return Response({}, status=status.HTTP_401_UNAUTHORIZED)
    
class YummiesGetRequestedHolidayManager(APIView): # Manager only
    permission_classes = (permissions.IsAuthenticated,) # Must be logged in to make a request
    authentication_classes = (SessionAuthentication,)
    def get(self, request):
        _, isManager, _ = IsValidEmployeeAndManager(request.user)
        if isManager: # Must be a manager
            locationId = self.request.GET.get('locationId')
            holidays = GetRequestedHolidaysManager(locationId)
            # Returns holidays at location
            return Response(holidays, status=status.HTTP_200_OK)
        return Response({}, status=status.HTTP_401_UNAUTHORIZED)
    
class YummiesSetHolidayRequest(APIView): # Manager only
    permission_classes = (permissions.IsAuthenticated,) # Must be logged in to make a request
    authentication_classes = (SessionAuthentication,)
    def post(self, request):
        _, isManager, _ = IsValidEmployeeAndManager(request.user)
        if isManager: # Must be a manager
            holidayId, accepted, reason = request.data["reqHolidayId"], request.data["accepted"], request.data["reason"]
            
            # Validation checks
            if holidayId and (not accepted == None):
                if (accepted or (not accepted and reason != "")):
                    # Sets the holuday request as accepted/declined
                    SetHolidayRequest(holidayId, accepted, reason)
                    return Response({}, status=status.HTTP_200_OK)

                return Response({"You must provide a reason if you are denying the request."}, status=status.HTTP_400_BAD_REQUEST)
            return Response({"Invalid Holiday ID or Accept value. Try again."}, status=status.HTTP_400_BAD_REQUEST)  
        return Response({}, status=status.HTTP_401_UNAUTHORIZED)


class YummiesGetCurrentHolidays(APIView): # Manager only
    permission_classes = (permissions.IsAuthenticated,) # Must be logged in to make a request
    authentication_classes = (SessionAuthentication,)
    def get(self, request):
        _, isManager, _ = IsValidEmployeeAndManager(request.user)
        if isManager: # Must be a manager
            locationId = self.request.GET.get('locationId')
            currentHolidays = GetCurrentHolidays(locationId)
            # Returns employees currently on holiday
            return Response(currentHolidays, status=status.HTTP_200_OK)
        return Response({}, status=status.HTTP_401_UNAUTHORIZED)



class YummiesGetPreferredDays(APIView): # Employee only
    permission_classes = (permissions.IsAuthenticated,) # Must be logged in to make a request
    authentication_classes = (SessionAuthentication,)
    def get(self, request):
        _, isManager, employee = IsValidEmployeeAndManager(request.user)
        if not isManager: # Employee only
            preferredDays = YummiesEmployeePreferredDays.objects.get(employeeId_id=employee.employeeId)
            # Gets user's preferred days
            if preferredDays:
                # If it exists, return the days table
                return Response(preferredDays.daysTable, status=status.HTTP_200_OK)
            return Response({"Unable to fetch preferred days. Please try again."}, status=status.HTTP_400_BAD_REQUEST)
        return Response({}, status=status.HTTP_401_UNAUTHORIZED)
    
class YummiesSetPreferredDay(APIView): # Employee only
    permission_classes = (permissions.IsAuthenticated,)  # Must be logged in to make a request
    authentication_classes = (SessionAuthentication,)
    def post(self, request):
        _, isManager, employee = IsValidEmployeeAndManager(request.user)
        if not isManager: # Must be an employee
            dayName = request.data["dayName"]
            preferredDays = YummiesEmployeePreferredDays.objects.get(employeeId_id=employee.employeeId)
            
            # Gets user's preferred days
            if preferredDays:
                # If it exists, set the day as the opposite of what it currently is
                preferredDays.daysTable[dayName.lower()] = not preferredDays.daysTable[dayName.lower()]
                preferredDays.save()
                return Response({}, status=status.HTTP_200_OK)
            return Response({"Error, please try again."}, status=status.HTTP_400_BAD_REQUEST)
        return Response({}, status=status.HTTP_401_UNAUTHORIZED)
            
    
class YummiesSendChat(APIView): # Manager/employee
    permission_classes = (permissions.IsAuthenticated,)  # Must be logged in to make a request
    authentication_classes = (SessionAuthentication,)
    def post(self, request):
        _, _, employee = IsValidEmployeeAndManager(request.user)
        subject, content, receiverId = request.data["subject"], request.data["content"], request.data["receiverId"]
        if subject and content and receiverId: # Validates that it all exists
            # Gets the receiver to send email to
            receiver = YummiesEmployees.objects.filter(employeeId=receiverId)
            if SendMailToReceiver(subject, content, employee, receiver):
                return Response({""}, status=status.HTTP_200_OK)
            return Response({"Error sending email. Please try again"}, status=status.HTTP_400_BAD_REQUEST)
    
class YummiesGetEmails(APIView): # Manager/employee
    permission_classes = (permissions.IsAuthenticated,)   # Must be logged in to make a request
    authentication_classes = (SessionAuthentication, )
    def get(self, request):
        _, _, employee = IsValidEmployeeAndManager(request.user)
        # Get all emails sent to employee
        emails = GetEmailsSentToEmployee(employee.employeeId)
        return Response(emails, status=status.HTTP_200_OK)
        
class YummiesSetEmailAsRead(APIView): # Manager/employee
    permission_classes = (permissions.IsAuthenticated,)   # Must be logged in to make a request
    permission_classes = (permissions.IsAuthenticated,)
    authentication_classes = (SessionAuthentication, )
    def post(self, request):
        emailId = request.data["emailId"]
        if emailId: # Checks if emailId is valid
            emails = YummiesEmployeeEmails.objects.filter(emailId=emailId)
            if emails.exists(): # Checks if it exists
                for email in emails:
                    email.readEmail = True
                    # Sets email as read and saves it
                    email.save()
                return Response({}, status=status.HTTP_200_OK)
        return Response({"No email ID provided. Please try again."}, status=status.HTTP_400_BAD_REQUEST)
    
class YummiesSetPassword(APIView): # Manager/employee
    permission_classes = (permissions.IsAuthenticated,) # Must be logged in to make a request
    authentication_classes = (SessionAuthentication, )
    def post(self, request):
        password = request.data["password"]
        
        if password: # Checks if password exists
             # Check if password matches requirements
            if ValidateSetPassword(password):
                _, _, employee = IsValidEmployeeAndManager(request.user)
                loginDetails = YummiesLoginDetails.objects.filter(employeeId = employee)
                if loginDetails.exists():
                    for loginDetail in loginDetails:
                        # Sets the users password and saves it
                        loginDetail.set_password(password)
                        loginDetail.save()
                        user = authenticate(username=employee.email, password=password)
                        login(request, user) # Logs the user in after setting password
                    return Response({"isManager": employee.isManager}, status=status.HTTP_200_OK)
            return Response({"Your password needs 8 characters, a number and a special character"}, status=status.HTTP_400_BAD_REQUEST)
        return Response({"No password provided. Please try again."}, status=status.HTTP_400_BAD_REQUEST)
    
class YummiesGetResetCode(APIView): # Manager/employee
    permission_classes = () # Allows anyone to make a POST request
    authentication_classes = (SessionAuthentication, )
    def post(self, request):
        data = request.data
        # Checks if data is valid
        if data:
            # Validates email
            if ValidateEmail(data):
                loginDetails = YummiesLoginDetails.objects.filter(email = data["email"])
                if loginDetails.exists():
                    for loginDetail in loginDetails:
                        otpCode = GetRandomCode("", 1)
                        # Adds reset password code to table for future reference
                        ResetPasswordCodes.append({"email": loginDetail.email, "code": otpCode})
                        SendEmail("Reset password - OTP", f"Your OTP is: {otpCode}", [loginDetail.email] )
                        return Response({"Code was sent to email."}, status=status.HTTP_200_OK)
        return Response({"Email is not valid. Please try again"}, status=status.HTTP_400_BAD_REQUEST)
    
class YummmiesAttemptResetPassword(APIView): # Manager/employee
    permission_classes = () # Allows anyone to make a POST request
    authentication_classes = (SessionAuthentication, )
    def post(self, request):
        data = request.data
        if data: # Checks if data is valid
            # Checks if email is valid
            if not ValidateEmail(data):
                return Response({"Email is not valid. Please try again"}, status=status.HTTP_400_BAD_REQUEST)
            # Check if password matches requirements
            if not ValidateSetPassword(data["password"]):
                return Response({"Your password needs 8 characters, a number and a special character"}, status=status.HTTP_400_BAD_REQUEST)

            # Checks if code provided is valid and matches one stored in array
            if IsResetPasswordCodeValid(data["email"], data["otp"]):
                loginDetails = YummiesLoginDetails.objects.filter(email = data["email"])
                if loginDetails.exists():
                    # If login details exist
                    password = data["password"]
                    for loginDetail in loginDetails:
                        # Set users password to inputted password
                        loginDetail.set_password(password)
                        loginDetail.save()
                        user = authenticate(username=data["email"], password=password)
                        login(request, user)
                        return Response({""}, status=status.HTTP_200_OK)
            return Response({"OTP Code was incorrect."}, status=status.HTTP_400_BAD_REQUEST)
            
        return Response({"Email is not valid. Please try again"}, status=status.HTTP_400_BAD_REQUEST)
    
class YummiesAttemptTwoFALogin(APIView): 
    permission_classes = () # Allows anyone to make a POST request
    authentication_classes = (SessionAuthentication, )
    def post(self, request):
        data = request.data
        # Checks if data is valid
        if data:
            # Checks if provided email is valid
            if not ValidateEmail(data):
                return Response({"Email is not valid. Please try again"}, status=status.HTTP_400_BAD_REQUEST)
            
            otpValid, user = IsOTPValid(data["email"], data["code"])
            # Checks if code is valid
            if otpValid:
                # If code is valid, log user in
                # user = authenticate(username=user.email, password=user.password)
                login(request, user)
                return Response({""}, status=status.HTTP_200_OK)
            return Response({"OTP Code or email is incorrect. Try again."}, status=status.HTTP_400_BAD_REQUEST)
            
        return Response({"Email or OTP was invalid"}, status=status.HTTP_400_BAD_REQUEST)
    
class YummiesGetSettings(APIView):
    permission_classes = (permissions.IsAuthenticated,) # Must be logged in to make a request
    authentication_classes = (SessionAuthentication, )
    def get(self, request):
        _, _, employee = IsValidEmployeeAndManager(request.user)
        # Gets user settings and sends to user
        settings = YummiesEmployeeSettings.objects.get(employeeId=employee).settings
        return Response(settings, status=status.HTTP_200_OK)
        
class YummiesToggleSetting(APIView): # Manager/employee
    permission_classes = (permissions.IsAuthenticated,)  # Must be logged in to make a request
    authentication_classes = (SessionAuthentication, )
    def post(self, request):
        _, _, employee = IsValidEmployeeAndManager(request.user)
        setting = request.data["setting"]
        settingsData = YummiesEmployeeSettings.objects.get(employeeId_id=employee)
        # Gets current user settings
        if settingsData and setting:
            # Sets the setting to opposite of what it currently is and saves it
            settingsData.settings[setting] = not settingsData.settings[setting]
            settingsData.save()
            return Response({}, status=status.HTTP_200_OK)
        return Response({"Error, please try again."}, status=status.HTTP_400_BAD_REQUEST)

class YummiesGetManagerDashboardData(APIView): # Manager only
    permission_classes = (permissions.IsAuthenticated,)  # Must be logged in to make a request
    authentication_classes = (SessionAuthentication,)
    def get(self, request):
        locationId = self.request.GET.get('locationid')
        if locationId: # Checks for location ID
            _, isManager, _ = IsValidEmployeeAndManager(request.user)
            if isManager: # Manager only
                # Returns all relevant data to manager
                dashboardData = []
                currentDate = dt.date.today().strftime("%Y-%m-%d")
                currentHolidays = GetCurrentHolidays(locationId)
                holidayRequests = GetRequestedHolidaysManager(locationId)
                employeesWorkingToday = GetRotaInformationForDate(currentDate, locationId)
                dashboardData = {"currentHolidays": currentHolidays, "holidayRequests": holidayRequests, "employeesWorkingToday": employeesWorkingToday or []}
                return Response(dashboardData , status=status.HTTP_200_OK)
        return Response({}, status=status.HTTP_400_BAD_REQUEST)


class YummiesGetEmployeeDashboardData(APIView):
    permission_classes = (permissions.IsAuthenticated,)  # Must be logged in to make a request
    authentication_classes = (SessionAuthentication,)
    def get(self, request):
        _, isManager, employee = IsValidEmployeeAndManager(request.user)
        if not isManager: # Employees only
            # Returns all relevant data to employee
            dashboardData = []
            currentDateObject = dt.date.today()
            currentDate = currentDateObject.strftime("%Y-%m-%d")
            upcomingShifts = GetEmployeeNextShifts(currentDate, employee)
            workedShifts = GetEmployeesWorkedShifts(currentDateObject, employee)
            dashboardData = {"upcomingShifts": upcomingShifts, "workedShifts": workedShifts}
            return Response(dashboardData , status=status.HTTP_200_OK)
        return Response({}, status=status.HTTP_401_UNAUTHORIZED)