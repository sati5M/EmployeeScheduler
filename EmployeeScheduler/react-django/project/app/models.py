from django.db import models
from django.contrib.auth.base_user import BaseUserManager
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin





# Creates the YummiesEmployeeLocations table
class YummiesEmployeeLocations(models.Model):
    empLocId = models.AutoField(primary_key=True)
    employeeId = models.ForeignKey("app.YummiesEmployees", on_delete=models.CASCADE)
    locationId = models.ForeignKey("app.YummiesLocations", on_delete=models.CASCADE)


# Default user settings
def default_settings():
    return {"stayloggedin": False, "2fa": False, "theme": "light"}


# Creates the YummiesEmployeeSettings table
class YummiesEmployeeSettings(models.Model):
	settingsId = models.AutoField(primary_key=True)
	employeeId = models.ForeignKey("app.YummiesEmployees", on_delete=models.CASCADE)
	settings = models.JSONField(default=default_settings)

# Creates the YummiesEmployeeEmails table
class YummiesEmployeeEmails(models.Model):
	emailId = models.AutoField(primary_key=True)
	employeeId = models.ForeignKey("app.YummiesEmployees", on_delete=models.CASCADE, related_name="sender")
	employeeIdReceiver = models.ForeignKey("app.YummiesEmployees", on_delete=models.CASCADE, related_name="receiver")
	emailSubject = models.CharField(max_length=200)
	emailContent = models.CharField(max_length=512)
	readEmail = models.BooleanField()
	timestamp = models.TimeField(auto_now_add=True)


# Default order history table
def default_order_history():
    return {}


# Creates the YummiesLocations table
class YummiesLocations(models.Model):
	locationId = models.AutoField(primary_key=True)
	locationName = models.CharField(max_length=30, unique=True)
	locationAddress = models.CharField(max_length=200, unique=True)
	locationNumber = models.CharField(max_length=12, unique=True)
	orderHistory = models.JSONField(blank=True, null=True, default=default_order_history)



# Creates the YummiesRota table
class YummiesRota(models.Model):
	rotaId = models.AutoField(primary_key=True)
	employeeId = models.ForeignKey("app.YummiesEmployees", on_delete=models.CASCADE)
	locationId = models.ForeignKey("app.YummiesLocations", on_delete=models.CASCADE)
	date = models.DateField()
	role = models.CharField(max_length=20)
	times = models.CharField(max_length=20)
	orderHistory = models.JSONField(blank=True, null=True, default=default_order_history)

# Creates the YummiesRequestedHolidays table
class YummiesRequestedHolidays(models.Model):
	reqHolidayId = models.AutoField(primary_key=True)
	employeeId = models.ForeignKey("app.YummiesEmployees", on_delete=models.CASCADE)
	startDate = models.DateField()
	endDate = models.DateField()
	reason = models.CharField(max_length=255)
	pending = models.BooleanField()
	isApproved = models.BooleanField()


# Default user preferred days
def default_days():
    return {"monday": False, "tuesday": False, "wednesday": False, "thursday": False, "friday": False, "saturday": False, "sunday": False,}

# Creates the YummiesEmployeePreferredDays table
class YummiesEmployeePreferredDays(models.Model):
	preferredDaysId = models.AutoField(primary_key=True)
	employeeId = models.ForeignKey("app.YummiesEmployees", on_delete=models.CASCADE)
	daysTable = models.JSONField(default=default_days)
	

# Creates the users
class AppUserManager(BaseUserManager):
	
	def create_user(self, email, password=None):
		if not email:
			raise ValueError('An email is required.')
		if not password:
			raise ValueError('A password is required.')
		email = self.normalize_email(email)
		user = self.model(email=email)
		user.set_password(password)
		user.save()
		return user
	def create_superuser(self, email, password=None):
		if not email:
			raise ValueError('An email is required.')
		if not password:
			raise ValueError('A password is required.')
		user = self.create_user(email, password)
		user.is_superuser = True
		user.save()
		return user


# Default user skills
def default_skills():
    return {"kebab": False, "pizza": False, "sauce": False}


# Creates the YummiesEmployees table
class YummiesEmployees(models.Model):
	employeeId = models.AutoField(primary_key=True)
	firstName = models.CharField(max_length=30, unique=True)
	dob = models.DateField()
	email = models.EmailField()
	address = models.CharField(max_length=200)
	skills = models.JSONField(default=default_skills)
	phoneNumber = models.CharField(max_length=12, unique=True)
	emergencyContactNumber = models.CharField(blank=True, null=True, max_length=12)
	isManager = models.BooleanField(default=False)
	class Meta:
		unique_together = ["phoneNumber", "email"]

# Creates the YummiesLoginDetails table
class YummiesLoginDetails(AbstractBaseUser, PermissionsMixin):
	detailsId = models.AutoField(primary_key=True)
	employeeId = models.ForeignKey("app.YummiesEmployees", on_delete=models.CASCADE)
	email = models.EmailField(max_length=50, unique=True)
	USERNAME_FIELD = 'email'
	objects = AppUserManager()
	def __str__(self):
		return self.email
