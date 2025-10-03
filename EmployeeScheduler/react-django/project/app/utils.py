import random
from .models import *
from .database import *
from django.contrib.auth import login
from datetime import datetime, timezone
def GetRandomCode(string, count): # Generates a random code using recursion
    string = string + str(random.randint(0,9))
    if count < 6:
        string = GetRandomCode(string, count+1)
    return string

def IsResetPasswordCodeValid(email, otp): # Checks if the reset password code is valid
    from .views import ResetPasswordCodes
    for otpData in ResetPasswordCodes:
        if otpData["email"] == email:
            return int(otp) == int(otpData["code"])
        
def IsOTPValid(email, otp): # Checks if the OTP  code is valid
    from .views import OTPCodes
    for otpData in OTPCodes:
        if otpData["email"] == email:
            return int(otp) == int(otpData["code"]), otpData["user"]
    return False, None
        
def IsStayLoggedInEnabled(request): # Checks if user has stay logged in enabled
    user = request.user
    isValidEmployee, _, employee = IsValidEmployeeAndManager(user)
    if isValidEmployee:
        stayLoggedIn = YummiesEmployeeSettings.objects.get(employeeId=employee).settings["stayloggedin"]
        twoFA = YummiesEmployeeSettings.objects.get(employeeId=employee).settings["2fa"]
        loginDetails = YummiesLoginDetails.objects.get(employeeId=employee)
        lastLogin = (loginDetails.last_login and datetime.now(timezone.utc) - (loginDetails.last_login)) or False
        # If user has twoFA and lastLogin exists
        if twoFA and lastLogin:
            # If they logged in under a minute ago
            lastLoginWasRecent = lastLogin.seconds < (60 * 1)
            if lastLoginWasRecent:
                return user
        # Returns the user if stayLoggedIn is true or returns None
        return stayLoggedIn and user or None
    
def IsLoginValid(request): # Checks if a login is valid
    data = request.data
    if data:
        assert ValidateEmail(data)
        assert ValidatePassword(data)
        serializer = UserLoginSerializer(data=data)
        if serializer.is_valid(raise_exception=True):
            return serializer.check_user(data)

def LoginUser(request, user): # Logs a user in
    userSerializer = UserSerializer(user)
    # Checks if their password is still the default password
    setPassword = authenticate(username=user, password="default") and True or False
    # Gets the employee
    employee = YummiesEmployees.objects.get(pk=userSerializer.data["employeeId_id"])
    # Gets their login details
    loginDetails = YummiesLoginDetails.objects.get(employeeId=employee)
    # Are they a manager?
    isManager = employee.isManager
    # Is 2FA enabled?
    twoFA = YummiesEmployeeSettings.objects.get(employeeId=userSerializer.data["employeeId_id"]).settings["2fa"]
    lastLogin = (loginDetails.last_login and datetime.now(timezone.utc) - (loginDetails.last_login)) or False
    if lastLogin: # If previously logged in
        lastLoginWasRecent = lastLogin.seconds < (60 * 15)
    else: # Never logged in before
        lastLoginWasRecent = False

    # If not twoFA or logged in recently, log user in
    if not twoFA or lastLoginWasRecent: 
        login(request, user)
    else:
        # Send 2FA code to user's email and save it on backend
        loginDetails.last_login = datetime.now(timezone.utc)
        loginDetails.save()
        code = GetRandomCode("", 1)
        SendEmail(f"OTP - {code}", f"Your OTP is: {code}", [employee.email] )
        from .views import OTPCodes
        OTPCodes.append({"email": employee.email, "code": code, "user": user})

    # Returns if password is default, if they are a manager, if 2FA was required and their name
    return setPassword, isManager, (twoFA and not lastLoginWasRecent or False), employee.firstName
