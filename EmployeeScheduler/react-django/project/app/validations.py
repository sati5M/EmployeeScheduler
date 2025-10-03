from django.core.exceptions import ValidationError
from django.contrib.auth import get_user_model
import datetime
from . views import *
import re
from . models import *


UserModel = get_user_model()

def ValidatePassword(data): # Checks if password exists in data
    password = data['password'].strip()
    if not password:
        raise ValidationError('Password is required.')
    return True

def ValidateName(data, value, errorValue): # Checks if provided value exists
    name = data[value].strip()
    if not name:
        return False, errorValue + ' has not been provided'
    return True, ""

def ValidateNumber(data, value, errorValue): # Checks if a number is in the correct format as the right length
    name = data[value].strip()
    if not name:
        return False, errorValue + ' has not been provided'
    
    phonePrefix = "+44"
    if not phonePrefix == name[0:3]:
        return False, errorValue + ' was not provided a valid phone number'

    if len(name) != 13:
        return False, "UK phone numbers have 13 digits (+44)"
    return True, ""
 
def ValidateEmail(data): # Validates an email using Regex
    regex = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,7}\b'
    email = data['email'].strip()
    if not email:
        return False, "Email has not been provided"
    
    if(re.fullmatch(regex, email)):
        return True, ""

    return False, "Incorrect email type submitted"


def ValidateSetPassword(password): # Validates password with regex
    specialCharacterRegex = "(?=.*?[#?!@$%^&*-])"
    if not re.match(specialCharacterRegex, password):
        return False
    numberRegex = "(?=.*?[0-9])"
    if not re.match(numberRegex, password):
        return False
    if len(password) < 8:
        return False
    return True


def ValidateAddEmployeeData(data): # Validates the data provided when adding an employee
    firstNameValidData = ValidateName(data, "firstName", "Name")
    if not firstNameValidData[0]:
        return False, firstNameValidData[1], False
    
    addressValidData = ValidateName(data, "address", "Address")
    if not addressValidData[0]:
        return False, addressValidData[1], False
    
    emailAddressValidData = ValidateEmail(data)
    if not emailAddressValidData[0]:
        return False, emailAddressValidData[1], False
    
    phoneNumberValidData = ValidateNumber(data, "phoneNumber", "Phone number")
    if not phoneNumberValidData[0]:
        return False, phoneNumberValidData[1], False

    if data["dob"] == "":
        return False, "Date of birth was not provided", False

    dob = datetime.datetime.strptime(data["dob"], "%Y-%m-%d")
    CurrentDate = datetime.datetime.now()
    if not CurrentDate > dob:
        return False, "Date of birth is in the future", False

    
    if not data["locations"]:
        return False, "No locations provided", False

    
    if not data["skills"]:
        return False, "No Skills provided", False

    
    return True, "", data["isEditing"]
    
def ValidateAddLocationData(data): # Validates the data provided when adding a location

    locationAddressValidData = ValidateName(data, "locationAddress", "Location address")
    if not locationAddressValidData[0]:
        return False, locationAddressValidData[1]
    
    locationNameValidData = ValidateName(data, "locationName", "Location name")
    if not locationNameValidData[0]:
        return False, locationNameValidData[1]

    
    locationNumberValidData = ValidateNumber(data, "locationNumber", "Location number")
    if not locationNumberValidData[0]:
        return False, locationNumberValidData[1]
    
    if not data["locationManagers"]:
        return False, "No managers provided"

    
    if not data["locationEmployees"]:
        return False, "No employees provided"
    
    return True, ""

def ValidateRequestHolidayData(data): # Validates the data provided when requesting a holiday
    if not data["startDate"]:
        return False, "No start date provided"
    
    if not data["endDate"]:
        return False, "No end date provided"
    
    dateToday = datetime.datetime.now()
    startDate = datetime.datetime.strptime(data["startDate"], "%Y-%m-%d")
    endDate = datetime.datetime.strptime(data["endDate"], "%Y-%m-%d")

    if startDate > endDate:
        return False, "Start date is past the end date"
    
    if dateToday > startDate:
        return False, "Start date is in the past."
    
    if dateToday > endDate:
        return False, "End date is in the past."

    return True, ""


def IsCurrentlyOnHoliday(startDate, endDate): # Returns if current date between start and end date
    dateToday = datetime.datetime.now()
    dateToday = datetime.datetime(dateToday.year, dateToday.month, dateToday.day)
    startDate = datetime.datetime(startDate.year, startDate.month, startDate.day)
    endDate = datetime.datetime(endDate.year, endDate.month, endDate.day)
    if startDate <= dateToday <= endDate:
        return True
    return False