
from . models import *
from . database import *
from . emailsender import *
import calendar
import random
import datetime as dt
import threading
from govuk_bank_holidays.bank_holidays import BankHolidays

# Gets all UK bank holidays
bank_holidays = BankHolidays()


# Randomises the employees array
def RandomiseArray(array):
    lenOfArray = len(array)
    for index in range(lenOfArray - 1, 0, -1):
        newIndex = random.randint(0, index)
        savedValue = array[index]
        array[index] = array[newIndex]
        array[newIndex] = savedValue
    return array

# Returns the day of the week
def GetDayOfWeek(date):
    days=["monday","tuesday","wednesday","thursday","friday","saturday","sunday"]
    dayNumber=date.weekday()
    return days[dayNumber]

# Checks if employee is on holiday/not
def EmployeeIsNotOnHoliday(employeeId):
    employeeHolidays = YummiesRequestedHolidays.objects.filter(isApproved=True, pending=False, employeeId_id=employeeId)
    # Get all of that employee's requested holidays that are approved
    for employeeHoliday in employeeHolidays:
        # Checks if that holiday is now
        if IsCurrentlyOnHoliday(employeeHoliday.startDate, employeeHoliday.endDate):
            return False

    return True 

# Returns list of employes who are not on holiday
def GetAllEmployeesAtLocationNotOnHolidayNotWorking(locationId, formattedDate):
    employees = YummiesEmployees.objects.prefetch_related("yummiesemployeelocations_set").all()
    foundEmployees = []
    # Gets all employees and loops through them
    for employee in employees:
        employeeLocations = employee.yummiesemployeelocations_set.all()
        # Gets their locations
        for empLocData in employeeLocations.all():
            # If location id matches one provided
            if empLocData.locationId_id == locationId:
                # If they are not on holiday + are not working elsewhere
                if EmployeeIsNotOnHoliday(employee.employeeId) and not YummiesRota.objects.filter(employeeId_id = employee.employeeId, date=formattedDate).exists():
                    employeePreferredDays = YummiesEmployeePreferredDays.objects.get(employeeId_id=employee.employeeId)
                    foundEmployees.append({"employee": employee, "preferredDays": employeePreferredDays})
    return foundEmployees


# Returns all employee emails at location
def GetAllEmployeeEmailsAtLocation(locationId):
    # Gets all records of YummiesEmployeeLocations with locationId set to locationId
    filteredEmployeeLocations = YummiesEmployeeLocations.objects.filter(locationId_id=locationId)
    emails = []
    for empLocData in filteredEmployeeLocations:
        employeeObjects = YummiesEmployees.objects.filter(employeeId=empLocData.employeeId_id)
        # Checks if there are any employees that work at location
        if employeeObjects.exists():
            for employeeObject in employeeObjects:
                # Add email to the list
                emails.append(employeeObject.email)

    return emails
    

def GenerateSchedule(locationId, month, startDay):
    currentYear = dt.date.today().year
    lastDayOfMonth = calendar.monthrange(currentYear, int(month))
    # Get list of emails so that all employees can be notified when new rota is available
    emailsToSendTo = GetAllEmployeeEmailsAtLocation(locationId)
    for i in range(startDay, lastDayOfMonth[1]+1): # +1 makes it inclusive
        currentDate = dt.datetime(currentYear, int(month), i)
        formattedDate = (currentDate).strftime("%Y-%m-%d")
        doesDateExist = YummiesRota.objects.filter(locationId_id=locationId, date=formattedDate).exists() 
        # Ensures that no employee on holiday will be selected to work
        employeesAtLocation = GetAllEmployeesAtLocationNotOnHolidayNotWorking(locationId, formattedDate)
        if not doesDateExist:
            # If date doesn't exist in rota, create it.
            # Randomises array for so employees have fair chance of working
            shuffledEmployeesAtLocation = RandomiseArray(employeesAtLocation)
            date = currentDate.strftime("%Y-%m-%d")
            # Finds the employees to work
            employeesWorking = findEmployeesToWork(None, shuffledEmployeesAtLocation, False, currentDate, {"kebab": False, "pizza": False, "sauce": False}, {}, False)
            
            # Adds the employees to the rota
            AddEmployeesToRota(locationId, employeesWorking, date)
            # Sends an email to Managers if it is a national holiday to warn them
            SendEmailToManagersIfNationalHoliday(date, locationId)

    SendEmail("New rota available", "New rota has been generated. Please check the website", emailsToSendTo)

def DeleteExistingRotaForDate(currentDate, locationId):
    formattedDate = (currentDate).strftime("%Y-%m-%d")
    rotaObjects = YummiesRota.objects.filter(date=formattedDate, locationId_id=locationId)
    # Checks if rota for that location on that day exists
    if rotaObjects.exists():
        for date in rotaObjects:
            # Deletes it if it exists
            date.delete()


# Regenerates the schedule for the provided monnth
def RegenerateSchedule(locationId, month):
    currentDate = dt.date.today()
    currentYear = currentDate.year
    startDay = 1
    if int(month) == currentDate.month:
        startDay = currentDate.day

    monthRange = calendar.monthrange(currentYear, int(month))
    lastDayOfMonth = (monthRange[1]) + 1 # +1 makes it act as inclusive
    for day in range(startDay, lastDayOfMonth):
        currentDate = dt.datetime(currentYear, int(month), day)
        DeleteExistingRotaForDate(currentDate, locationId)
        # Deletes the rota for the provided date and location

    # Generates a new schedule for the rest of the month
    GenerateSchedule(locationId, month, startDay)
    pass


# Checks if all roles are fulfilled
def allRolesFulfilled(foundEmployees):
    for _, value in enumerate(foundEmployees):
        if foundEmployees[value] == False:
            return False

    return True


# Finds a list of employees that aren't on holiday that can work using recursion
def findEmployeesToWork(employeesWorking, shuffledEmployees, ignorePreferred, date, foundEmployees, isWorking, ignoreSkills):
    count = 0
    employeesWorking = employeesWorking or []
    dayOfTheWeek = GetDayOfWeek(date)
    for _, employee in enumerate(shuffledEmployees):
        count = count + 1
        for _, role in enumerate(foundEmployees):
            # If the day is preferred or to just ignore that value
            if employee["preferredDays"].daysTable[dayOfTheWeek] or ignorePreferred:
                # If they have the skills required or to ignore it and if no one has been found for that role and they aren't already set as working
                if ((employee["employee"].skills[role] or ignoreSkills) and not foundEmployees[role] and not employee["employee"].firstName in isWorking):
                    # Set user as working
                    foundEmployees[role] = True
                    isWorking[employee["employee"].firstName] = True
                    employeesWorking.append({"employee":employee["employee"], "role": role})
    # If all roles were found, no need to loop again
    if not ignorePreferred and allRolesFulfilled(foundEmployees):
        return employeesWorking
    # If all roles were not found, loop again this time ignoring their preferred days
    elif not ignorePreferred and not allRolesFulfilled(foundEmployees):
        return findEmployeesToWork(employeesWorking, shuffledEmployees, True, date, foundEmployees, isWorking, ignoreSkills)
    # If all roles were not found, loop again this time ignoring their skills
    elif ignorePreferred and not ignoreSkills and not allRolesFulfilled(foundEmployees):
        return findEmployeesToWork(employeesWorking, shuffledEmployees, ignorePreferred, date, foundEmployees, isWorking, True)
    # If all roles were found, and ignore preferred, return the employees
    elif ignorePreferred and allRolesFulfilled(foundEmployees):
        return employeesWorking
    # If skills and preferred are ignored, return the employees as there will be no one else that can work.
    elif ignorePreferred and ignoreSkills:
        return employeesWorking




def GenerateRotaEveryTwoWeeks():
    allLocations = YummiesLocations.objects.all()
    if allLocations.exists():
        # Locations exist
        currentDate = dt.date.today()
        currentYear = currentDate.year
        currentMonth = currentDate.month
        startDay = currentDate.day
        monthRange = calendar.monthrange(currentYear, int(currentMonth))
        lastDayOfMonth = (monthRange[1]) + 1 # +1 makes it act as inclusive
        for location in allLocations: # Loop through all locations
            for day in range(startDay, lastDayOfMonth): # Loop through the days
                currentDate = dt.datetime(currentYear, int(currentMonth), day)
                formattedDate = (currentDate).strftime("%Y-%m-%d")
                if not YummiesRota.objects.filter(date=formattedDate, locationId_id=location.locationId).exists():
                    GenerateSchedule(location.locationId, currentMonth, startDay) # Generates schedule if doesn't exist



thread = threading.Thread(target=GenerateRotaEveryTwoWeeks)
thread.start()
