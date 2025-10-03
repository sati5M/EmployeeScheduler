from . models import *
from . validations import *
from . serializer import *
from . emailsender import *
from datetime import datetime
import datetime as dt
import calendar



# Adds user to login details table
def AddEmployeeToLoginDetails(data):
    loginDetails = YummiesLoginDetails(employeeId = data["employeeId"], email = data["email"])
    # Sets their password hashed
    loginDetails.set_password(data["password"])
    loginDetails.save()

# Adds user to settings table
def AddEmployeeToSettings(employee):
    settings = YummiesEmployeeSettings(employeeId = employee)
    settings.save()

# Adds user to provided locations
def AddEmployeeToLocations(employee, locations):
    for locationData in locations: # Loops through all locations
        location = YummiesLocations.objects.get(pk=locationData["value"])
        employeeLocation = YummiesEmployeeLocations(employeeId = employee, locationId = location)
        employeeLocation.save()

# Adds user to preferred days table
def AddEmployeeToPreferredDays(employee):
    preferredDays = YummiesEmployeePreferredDays(employeeId = employee)
    preferredDays.save()

# Formats the employees skill ensuring that all skills stay in the table even if false
def FormatEmployeeSkills(skills):
    formattedSkills = {"kebab": False, "pizza": False, "sauce": False}
    for skillsData in skills:
        formattedSkills[skillsData["value"]] = True
    return formattedSkills

# Creates employee
def CreateEmployee(data):
    try:
        # Formats their skills
        formattedSkills = FormatEmployeeSkills(data["skills"])
        # Creates and saves employee with data provided
        employee = YummiesEmployees(firstName = data["firstName"], dob = data["dob"], address = data["address"], phoneNumber = data["phoneNumber"], email = data["email"], skills=formattedSkills, isManager = False)
        employee.save()
        # Saves their login data to new dict
        loginData = {"employeeId": employee, "email": data["email"], "password": "default"}

        AddEmployeeToLoginDetails(loginData) # Adds employee to login details table
        AddEmployeeToPreferredDays(employee) # Adds employee to preferred days table
        AddEmployeeToSettings(employee) # Adds employee to settings table
        AddEmployeeToLocations(employee, data["locations"])  # Adds employee to provided locations tables
    except:
        return "Error adding user. Ensure that number and email are not shared with other employees."
    

# Checks if location exists in a table
def IsLocationPresentInTable(locationId, locations):
    for location in locations:
        if location["value"] == locationId:
            return True
    return False

def AddAndRemoveEmployeeFromNewLocations(employee, locations):
    allLocations = YummiesEmployeeLocations.objects.filter(employeeId_id=employee)

    for location in allLocations:
        # Removes employee from any location he no longer works at
        if not IsLocationPresentInTable(location.locationId.locationId, locations):
            location.delete()
        
    for location in locations:   
        # Adds employee to new locations he works at 
        doesEmployeeWorkAtLocation = YummiesEmployeeLocations.objects.filter(employeeId_id=employee, locationId_id=location["value"])
        # Checks if employee already works there
        if not doesEmployeeWorkAtLocation.exists():
            locationData = YummiesLocations(locationId = location["value"])
            employeeLocation = YummiesEmployeeLocations(employeeId = employee, locationId = locationData)
            employeeLocation.save()


def EditEmployee(data):
    try:
        employeeId = data["employeeId"]
        employeeData = YummiesEmployees.objects.filter(employeeId=employeeId)
        if employeeData.exists():
            # Checks if employee eists
            for employee in employeeData:
                # Edits all of the employees data
                employee.firstName = data["firstName"]
                employee.dob = data["dob"] 
                employee.address = data["address"]
                employee.phoneNumber = data["phoneNumber"] 
                employee.email = data["email"] 
                employee.skills = FormatEmployeeSkills(data["skills"])
                employee.isManager = data["isManager"] 
                AddAndRemoveEmployeeFromNewLocations(employee, data["locations"]) # Adds/remove from locations
                employee.save() # Saves employee
    except:
        return "Error editing user. Ensure all data is valid."



# Adds manager to locations
def AddManagersToLocation(location, data):

    try:
        for employeeData in data:
            doesEmployeeExist = YummiesEmployeeLocations.objects.filter(employeeId_id=employeeData["value"], locationId_id=location.locationId).exists()
             # If they don't exist at that location, add them
            if not doesEmployeeExist:
                employee = YummiesEmployees.objects.get(pk=employeeData["value"])
                employee.isManager = True # Set them as manager
                employee.save() # Save employee
                employeeLocation = YummiesEmployeeLocations(employeeId = employee, locationId = location) 
                employeeLocation.save() # Saves employee locations table
    except:
        return 

# Adds employees to location
def AddEmployeesToLocation(location, data):
    try:
        for employeeData in data:
            doesEmployeeExist = YummiesEmployeeLocations.objects.filter(employeeId_id=employeeData["value"], locationId_id=location.locationId).exists()
             # If they don't exist at that location, add them
            if not doesEmployeeExist:
                employee = YummiesEmployees.objects.get(pk=employeeData["value"])
                employeeLocation = YummiesEmployeeLocations(employeeId = employee, locationId = location)
                employeeLocation.save() # Add and save them to table
    except:
        return 

# Add employees to rota
def AddEmployeesToRota(locationId, workingEmployees, date):
    if workingEmployees:
        for employee in workingEmployees:
            # Adds listed employees to rota and saves them
            rota = YummiesRota(locationId_id = locationId, employeeId_id = employee["employee"].employeeId, role= employee["role"], date=date, times="15:00-23:30")
            rota.save()
        pass

# Adds a singular employee to rota
def AddEmployeeToRota(locationId, employeeId, date):
    rota = YummiesRota(locationId_id = locationId, employeeId_id = employeeId, role= "Chef", date=date, times="15:00-23:30")
    rota.save()
    
# Adds a holiday request to database
def AddHolidayRequest(employee, startDate, endDate, reason):
    # Creates and saves the request
    holidayRequest = YummiesRequestedHolidays(employeeId_id = employee.employeeId, startDate=startDate, endDate=endDate, reason=reason, pending=True, isApproved=False)
    holidayRequest.save()

    locationsEmployeeWorksAt = YummiesEmployeeLocations.objects.filter(employeeId_id=employee.employeeId)
    if locationsEmployeeWorksAt.exists():
        for location in locationsEmployeeWorksAt:
            # Sends emails to managers at all locations he works at   
            SendEmailToAllManagersAtLocation("Holiday request created", f"{employee.firstName} has created a holiday request from {startDate} to {endDate}. Please check the holiday requests.", location.locationId)

# Creates a location
def CreateLocation(data):
    try:
        # Create and save the location
        location = YummiesLocations(locationName = data["locationName"], locationAddress = data["locationAddress"], locationNumber = data["locationNumber"])
        location.save()
        # Add all provided managers/employees to location
        AddManagersToLocation(location, data["locationManagers"])
        AddEmployeesToLocation(location, data["locationEmployees"])
    except:
        return


# Delets a location
def DeleteLocation(locationId):
    try:
        filteredEmployeeLocations = YummiesEmployeeLocations.objects.filter(locationId_id=locationId)
        # Checks if it exists
        if filteredEmployeeLocations.exists():
            # Delete all instances of location in the YummiesEmployeeLocations table
            for empLocData in filteredEmployeeLocations:
                empLocData.delete()
    except:
        pass

    try:
        # Delete location from YummiesLocation table
        location = YummiesLocations.objects.get(locationId=locationId)
        location.delete()
    except:
        pass

# Gets all requested holidays for employee
def GetRequestedHolidays(employeeId):
    # Gets all holidays requested by employee that are pending
    employeeRequestedHolidays = YummiesRequestedHolidays.objects.filter(employeeId_id=employeeId, pending=True)
    requestedHolidays = []
    # Checks if they have any requests
    if employeeRequestedHolidays.exists():
        for employeeHolidayRequest in employeeRequestedHolidays:
            requestedHolidays.append({"reqHolidayId": employeeHolidayRequest.reqHolidayId, "startDate": employeeHolidayRequest.startDate, "endDate": employeeHolidayRequest.endDate, "reason": employeeHolidayRequest.reason})
    return requestedHolidays

# Gets all requested holidays at location
def GetRequestedHolidaysManager(locationId):
    employeeRequestedHolidays = YummiesRequestedHolidays.objects.filter(pending=True)
    requestedHolidays = []
    if employeeRequestedHolidays.exists():
        # Checks if any holiday requests are pending
        for employeeHolidayRequest in employeeRequestedHolidays:
            doesEmployeeWorkAtLocation = YummiesEmployeeLocations.objects.filter(employeeId_id=employeeHolidayRequest.employeeId, locationId_id=locationId)
            # Checks if employee works at that location
            if doesEmployeeWorkAtLocation.exists():
                # If they do, add to array
                requestedHolidays.append({"name": employeeHolidayRequest.employeeId.firstName, "reqHolidayId": employeeHolidayRequest.reqHolidayId, "startDate": employeeHolidayRequest.startDate, "endDate": employeeHolidayRequest.endDate, "reason": employeeHolidayRequest.reason})
    return requestedHolidays


# Deletes a holiday request
def DeleteHolidayRequest(employeeId, reqHolidayId):
    holidayToDelete = YummiesRequestedHolidays.objects.filter(employeeId_id=employeeId, reqHolidayId=reqHolidayId)
    # Check if it exists
    if holidayToDelete.exists():
        for holiday in holidayToDelete:
            # Delete it
            holiday.delete()

# Sets holiday request as accepted/denied
def SetHolidayRequest(holidayId, accepted, reason):
    # Finds holiday with that holidayId that is pending and is not approved
    holidayToSet = YummiesRequestedHolidays.objects.filter(pending=True, isApproved=False, reqHolidayId=holidayId)
    if holidayToSet.exists():
        for holiday in holidayToSet:
            # Sets the holiday request as accepted variable
            holiday.isApproved = accepted
            holiday.pending = False
            holiday.save()
            # Saves it and sends email to person who made the request
            SendEmail(f"Holiday request {accepted and "accepted" or "denied"}", f"Your holiday from {holiday.startDate} to {holiday.endDate} has been {accepted and "accepted" or "denied"} {not accepted and f"\nThe reason for it being denied is: {reason}" or ""}", {holiday.employeeId.email})


# Gets current holidays at location
def GetCurrentHolidays(locationId):
    employeeLocations = YummiesEmployeeLocations.objects.filter(locationId_id=locationId)
    currentHolidays = []
    if employeeLocations.exists():
        # Checks if any employees exist at location
        for empLocData in employeeLocations:
            employeeHolidays = YummiesRequestedHolidays.objects.filter(isApproved=True, pending=False, employeeId_id=empLocData.employeeId)
            # Checks for approved holidays that aren't pending at location
            for employeeHoliday in employeeHolidays:
                if IsCurrentlyOnHoliday(employeeHoliday.startDate, employeeHoliday.endDate):
                    # If the holiday is currently ongoing, add to table
                    currentHolidays.append({"name": employeeHoliday.employeeId.firstName,"startDate": employeeHoliday.startDate, "endDate": employeeHoliday.endDate, "holidayId":employeeHoliday.reqHolidayId})

    return currentHolidays
                    

# Deletes an employee               
def DeleteEmployee(employeeId):

    try:
        # Deletes their login details
        loginDetails = YummiesLoginDetails.objects.get(employeeId_id=employeeId)
        loginDetails.delete()
    except:
        pass

    try:
        # Deletes their employee object
        employee = YummiesEmployees.objects.get(employeeId=employeeId)
        employee.delete()
    except:
        pass

    try:
        # Deletes their preferredDays]
        preferredDays = YummiesEmployeePreferredDays.objects.get(employeeId_id=employeeId)
        preferredDays.delete()
    except:
        pass

    try:
        # Deletes their settings
        settings = YummiesEmployeeSettings.objects.get(employeeId_id=employeeId)
        settings.delete()
    except:
        pass

    try:
        # Deletes them from all locations
        filteredEmployeeLocations = YummiesEmployeeLocations.objects.filter(employeeId_id=employeeId)
        if filteredEmployeeLocations:
            for empLocData in filteredEmployeeLocations:
                empLocData.delete()
    except:
        pass

    try:
        # Deletes employee from rota
        filteredRota = YummiesRota.objects.filter(employeeId_id=employeeId)
        if filteredRota:
            for rotaData in filteredRota:
                rotaData.delete()
    except:
        pass


# Get all data of employees that are working
def GetEmployeesWorking(rotaData):
    workingEmployees = []
    workingEmployeesIds = []
    
    for rota in rotaData:
        employeeInformation = YummiesEmployees.objects.get(employeeId=rota.employeeId_id)
        # Gets the employee that is working data and adds to table
        workingEmployees.append({"name": employeeInformation.firstName, "employeeId": employeeInformation.employeeId, "times": rota.times, "role": "Chef"})
        workingEmployeesIds.append(employeeInformation.employeeId)
    return workingEmployees, workingEmployeesIds

# Checks if all their preferred days are false
def IsAllPreferredDaysFalse(daysTable):
    for day in daysTable:
        if daysTable[day] == True:
            return False
    return True

# Checks if a date is preferred for the employee
def IsDatePreferredForEmployee(employee, dayOfWeek):
    preferredDays = YummiesEmployeePreferredDays.objects.get(employeeId=employee)
    daysTable = preferredDays.daysTable
    # Gets their day table
    if IsAllPreferredDaysFalse(daysTable):
        # Returns none if they haven't selected any days
        return None
    # Returns the value if they have selected other days
    return daysTable[dayOfWeek]

# Get all data of employees that are working

def GetEmployeesNotWorking(workingEmployeeIds, locationId, date):
    notWorkingEmployees = []
    dateObject = datetime.strptime(date, "%Y-%m-%d").weekday()
    # Gets the day of the week to check if the day is preferred
    dayOfWeek = calendar.day_name[dateObject].lower()
    # Gets all YummiesEmployeeLocations data based on locationId
    employeeLocationData = YummiesEmployeeLocations.objects.filter(locationId = locationId)
    if employeeLocationData.exists():
        for empLocData in employeeLocationData:
            # Checks if they are not working here and not working elsewhere
            if not empLocData.employeeId_id in workingEmployeeIds and not YummiesRota.objects.filter(date=date, employeeId_id = empLocData.employeeId_id).exists():
                employeeInformation = YummiesEmployees.objects.get(employeeId=empLocData.employeeId_id)
                isPreferredDay = IsDatePreferredForEmployee(employeeInformation, dayOfWeek)
                notWorkingEmployees.append({"name": employeeInformation.firstName, "employeeId": employeeInformation.employeeId, "isPreferred": isPreferredDay})

    return notWorkingEmployees


# Gets the rota information for a certain date
def GetRotaInformationForDate(date, locationId):
    rotaInformation = YummiesRota.objects.filter(date=date, locationId_id = locationId)
    doesDateExist = rotaInformation.exists()
    # Checks if date exists in rota
    if (doesDateExist):
        workingEmployees, workingEmployeesIds = GetEmployeesWorking(rotaInformation)
        notWorkingEmployees = GetEmployeesNotWorking(workingEmployeesIds, locationId, date)
        # Returns the working employees and the not working employees
        return workingEmployees, notWorkingEmployees

# Checks if the date is in the future
def IsDateInFuture(date):       
    date = dt.datetime.strptime(date, "%Y-%m-%d")
    CurrentDate = dt.datetime.now()
    # If date is today or past today
    if CurrentDate >= date:
        return False
    return True

# Gets the rota information for the user on a certain date
def GetRotaInformationForEmployeeOnDate(date, employeeId):
    # Gets all YummiesRota object where date is date and employeeId is employeeId
    rotaInformation = YummiesRota.objects.filter(date=date, employeeId = employeeId)
    doesDateExist = rotaInformation.exists()
    if (doesDateExist):
        # Checks if it exists
        for rotaData in rotaInformation:
            # Returns the user's rota data
            return {"date": rotaData.date, "locationName": rotaData.locationId.locationName, "time": rotaData.times, "inFuture": IsDateInFuture(date)}
        
# Gets the three next shifts for the employee
def GetEmployeeNextShifts(currentDate, employee):
    nextShifts = []
    shiftsAfterCurrentDate = YummiesRota.objects.filter(date__gte=currentDate, employeeId=employee).order_by("date")
    # Checks if user has any upcoming shifts ordered by date
    if shiftsAfterCurrentDate.exists():
        # Gets the first three records
        shiftsAfterCurrentDate = shiftsAfterCurrentDate[:3]
        for shift in shiftsAfterCurrentDate:
            # Adds to array
            nextShifts.append({"date": shift.date, "times": shift.times, "rotaId": shift.rotaId, "role": "Chef"})
    return nextShifts
    
# Gets all the shifts worked by employee in month
def GetEmployeesWorkedShifts(currentDate, employee):
    currentYear = currentDate.year
    currentMonth = currentDate.month
    lastDayOfMonth = calendar.monthrange(currentYear, int(currentDate.month))[1]

    startDate = dt.date(currentYear, currentMonth, 1).strftime("%Y-%m-%d")
    endDate = dt.date(currentYear, currentMonth, lastDayOfMonth).strftime("%Y-%m-%d")
    employeesShiftsThisMonth = YummiesRota.objects.filter(date__gte=startDate, date__lte=endDate, employeeId=employee).order_by("date")
    counter = 0
    if employeesShiftsThisMonth.exists():
        for shift in employeesShiftsThisMonth:
            if not IsDateInFuture(str(shift.date)) and shift.date != currentDate:
                counter += 1
    return counter

# Returns if user is a valid employee and a manager   
def IsValidEmployeeAndManager(data):
    serializer = UserSerializer(data)
    if serializer:
        # Logged in
        employee = YummiesEmployees.objects.get(pk=serializer.data["employeeId_id"])
        return True, employee.isManager, employee
    # Not logged in
    return False, False, False
    
# Adds email to a database
def AddEmailToDatabase(employee, managerId, subject, content):
    email = YummiesEmployeeEmails(employeeId=employee, employeeIdReceiver=managerId, emailSubject=subject, emailContent=content, readEmail=False)
    email.save()

# Gets all emails sent to an employee id
def GetEmailsSentToEmployee(employeeId):
    emails = []
    emailData = YummiesEmployeeEmails.objects.filter(employeeIdReceiver_id=employeeId)
    if emailData.exists():
        # Checks if the emailData exists and if so loops through it
        for email in emailData:
            # Adds all emails to array
            emails.append({"emailId": email.emailId, "senderName": email.employeeId.firstName, "emailSubject": email.emailSubject, "emailContent": email.emailContent, "isRead": email.readEmail})
    return emails

# Gets all locations that an employee works at
def GetAllLocationsEmployeeWorksAt(employee):
    # Gets all YummiesEmployeeLocations objects where employeeId is employee
    locationData = YummiesEmployeeLocations.objects.filter(employeeId=employee)
    locations = []
    if locationData.exists():
        for empLocData in locationData:
            # Loops through it adding all locations to array
            location = empLocData.locationId
            locations.append({ "label": location.locationName, "value": location.locationId })
    return locations

# Gets the employee's skills
def GetAllEmployeeSkills(employee):
    skills = []
    for skill in employee.skills:
        if employee.skills[skill]:
            # Checks if they have that skill
            skills.append({ "label": skill, "value": skill })
    return skills
