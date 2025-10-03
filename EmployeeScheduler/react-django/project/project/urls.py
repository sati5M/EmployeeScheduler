"""
URL configuration for project project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/4.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.urls import path
from app.views import *
from app.schedule import *


urlpatterns = [

    # Argument 1 = Path, Argument 2 = Class to follow in views.py
    path('login/',  UserLogin.as_view()),
    path('logout/', UserLogout.as_view()),
    path('user/', UserView.as_view()),
    path('getmanagers/', YummiesGetManagers.as_view()),
    path('getemployeeswithlocation/', YummiesGetEmployeesWithLocations.as_view()),
    path('getemployees/', YummiesGetEmployees.as_view()),
    path('addoreditemployee/', YummiesAddOrEditEmployee.as_view()),
    path('removeemployee/', YummiesRemoveEmployee.as_view()),
    path('removelocation/', YummiesRemoveLocation.as_view()),
    path('addlocation/', YummiesAddLocation.as_view()),
    path('getlocations/', YummiesGetLocations.as_view()),
    path('getrotaforlocation/', YummiesGetRotaForLocationInMonth.as_view()),
    path('getrotaforemployee/', YummiesGetRotaForEmployeeInMonth.as_view()),
    path('addemployeetoday/', YummiesAddEmployeeToDay.as_view()),
    path('removeemployeefromday/', YummiesRemoveEmployeeFromDay.as_view()),
    path('regeneraterota/', YummiesRegenerateRota.as_view(), ),
    path('requestholiday/', YummiesRequestHoliday.as_view()),
    path('getholidayrequests/', YummiesGetRequestedHoliday.as_view()),
    path('deleteholidayrequest/', YummiesDeleteHolidayRequest.as_view()),
    path('getholidayrequestsmanager/', YummiesGetRequestedHolidayManager.as_view()),
    path('acceptholidayrequest/', YummiesSetHolidayRequest.as_view()),
    path('getcurrentholidays/', YummiesGetCurrentHolidays.as_view()),
    path('getpreferreddays/', YummiesGetPreferredDays.as_view()),
    path('setpreferredday/', YummiesSetPreferredDay.as_view()),
    path('sendchat/', YummiesSendChat.as_view()),
    path('getemails/', YummiesGetEmails.as_view()),
    path('setemailasread/', YummiesSetEmailAsRead.as_view()),
    path('setpassword/', YummiesSetPassword.as_view()),
    path('getresetcode/', YummiesGetResetCode.as_view()),
    path('attemptresetpassword/', YummmiesAttemptResetPassword.as_view()),
    path('attempt2falogin/', YummiesAttemptTwoFALogin.as_view()),
    path('getsettings/', YummiesGetSettings.as_view()),
    path('togglesettings/', YummiesToggleSetting.as_view()),
    path('getdashboarddata/', YummiesGetEmployeeDashboardData.as_view()),
    path('getdashboarddatamanager/', YummiesGetManagerDashboardData.as_view()),
]
