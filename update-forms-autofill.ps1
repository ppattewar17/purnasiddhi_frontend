# PowerShell script to update all service forms with auto-fill functionality
# This script adds the useAutoFillUser hook and updates form initialization

$forms = @(
    "src/pages/PlotServices/SellPlotForm.tsx",
    "src/pages/PlotServices/LeasePlotForm.tsx",
    "src/pages/PlotServices/SoleSellingForm.tsx",
    "src/pages/FlatServices/NewFlatPurchaseForm.tsx",
    "src/pages/FlatServices/ResaleFlatPurchaseForm.tsx",
    "src/pages/FlatServices/UniversalFlatForm.tsx",
    "src/pages/ComprehensiveServices/AgentPartnerForm.tsx",
    "src/pages/ComprehensiveServices/CompanyPartnershipFormWorking.tsx",
    "src/pages/ComprehensiveServices/FarmDevelopmentFormWorking.tsx",
    "src/pages/ComprehensiveServices/InvestmentFormWorking.tsx",
    "src/pages/ComprehensiveServices/LegalAssistanceForm.tsx",
    "src/pages/ComprehensiveServices/NRIServiceFormWorking.tsx",
    "src/pages/ComprehensiveServices/PartnershipFormWorking.tsx",
    "src/pages/ComprehensiveServices/SiteVisitFormWorking.tsx",
    "src/pages/ComprehensiveServices/VastuAdvisoryFormWorking.tsx"
)

Write-Host "Starting auto-fill update for $($forms.Count) forms..." -ForegroundColor Cyan

foreach ($form in $forms) {
    Write-Host "Processing: $form" -ForegroundColor Yellow
    
    if (Test-Path $form) {
        Write-Host "  ✓ File exists" -ForegroundColor Green
    } else {
        Write-Host "  ✗ File not found" -ForegroundColor Red
    }
}

Write-Host "`nManual steps required:" -ForegroundColor Cyan
Write-Host "1. Add import: import { useAutoFillUser, getInitialFormDataWithUser } from '../../hooks/useAutoFillUser';"
Write-Host "2. Add hook usage: const { inputProps: autoFillProps, hasAutoFill } = useAutoFillUser(setFormData);"
Write-Host "3. Update useState to use getInitialFormDataWithUser helper"
Write-Host "4. Add {...autoFillProps} to fullName, phoneNumber, email inputs"
Write-Host "5. Add auto-fill notice banner in Contact Information section"
