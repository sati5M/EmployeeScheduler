
from django.core.mail import send_mail
from .models import *
from govuk_bank_holidays.bank_holidays import BankHolidays

bankHolidays = BankHolidays()

# Sends email to lists
def SendEmail(subject, message, sendToEmails):
    send_mail(
        subject,
        message,
        'settings.EMAIL_HOST_USER',
        sendToEmails,
        fail_silently=False
    )

# Gets all the emails of all the managers at a certain location
def GetAllManagerEmailsAtLocation(locationId):
    # Gets all employees at location
    allEmployeesAtLocation = YummiesEmployeeLocations.objects.filter(locationId_id=locationId)
    emails = []
    if allEmployeesAtLocation.exists():
        # Checks if it exists
        for empLocData in allEmployeesAtLocation:
            if empLocData.employeeId.isManager:
                # Adds them to the array if they are a manager
                emails.append(empLocData.employeeId.email)
    return emails

# Sends email to all the managers at a location
def SendEmailToAllManagersAtLocation(subject, message, locationId):
    managerEmails = GetAllManagerEmailsAtLocation(locationId)
    SendEmail(subject, message, managerEmails)
    return True

# Checks if a day is a national holiday and if so, sends an email to all managers
def SendEmailToManagersIfNationalHoliday(date, locationId):
    for bankHoliday in bankHolidays:
        if str(bankHoliday["date"]) == str(date):
            SendEmailToAllManagersAtLocation("National holiday coming up", f"You may need to book more employees on {date}. It is {bankHoliday["title"]}", locationId)


# Sends an email to a receiver and adds it to the database
def SendMailToReceiver(subject, content, sender, receiver):
    from .database import AddEmailToDatabase
    if receiver.exists():
        # Checks if receiver exists
        for receiverData in receiver:
            AddEmailToDatabase(sender, receiverData, subject, content)
            email = YummiesEmployees.objects.get(employeeId=receiverData.employeeId).email
            SendEmail(subject + f" - Email from {sender.firstName}", content, [email])
        return True
    return False