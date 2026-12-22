# Auto-Fill User Data in Service Forms - Implementation Guide

## Pattern to Apply to ALL Forms

### Step 1: Update Imports
```typescript
// ADD these imports
import { useAuth } from '../../contexts/AuthContext'; // If not already present
import { useAutoFillUser, getInitialFormDataWithUser } from '../../hooks/useAutoFillUser';

// MODIFY this line to include 'user'
const { token, isAuthenticated, user } = useAuth();
```

### Step 2: Update useState for formData
```typescript
// BEFORE:
const [formData, setFormData] = useState<YourFormDataType>({
    fullName: '',
    phoneNumber: '',
    email: '',
    // ... other fields
});

// AFTER:
const [formData, setFormData] = useState<YourFormDataType>(() =>
    getInitialFormDataWithUser<YourFormDataType>(user, {
        // ... other fields (NOT fullName, phoneNumber, email)
    })
);
```

### Step 3: Add Auto-Fill Hook
```typescript
// Add this line after useState declarations
const { inputProps: autoFillProps, hasAutoFill } = useAutoFillUser(setFormData);
```

### Step 4: Update Contact Information Section in JSX
```tsx
{/* Contact Information */}
<div className="form-section">
    <h3 className="section-title">Contact Information</h3>
    {hasAutoFill && (
        <div className="auto-fill-notice">
            ℹ️ Your contact details have been auto-filled from your profile
        </div>
    )}
    <div className="form-grid">
        <div className="form-group">
            <label htmlFor="fullName">Full Name *</label>
            <input
                type="text"
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                className={errors.fullName ? 'error' : ''}
                {...autoFillProps}  // ADD THIS
            />
            {errors.fullName && <span className="error-message">{errors.fullName}</span>}
        </div>

        <div className="form-group">
            <label htmlFor="phoneNumber">Phone Number *</label>
            <input
                type="tel"
                id="phoneNumber"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
                placeholder="10 digit mobile number"
                className={errors.phoneNumber ? 'error' : ''}
                {...autoFillProps}  // ADD THIS
            />
            {errors.phoneNumber && <span className="error-message">{errors.phoneNumber}</span>}
        </div>

        <div className="form-group full-width">
            <label htmlFor="email">Email Address *</label>
            <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={errors.email ? 'error' : ''}
                {...autoFillProps}  // ADD THIS
            />
            {errors.email && <span className="error-message">{errors.email}</span>}
        </div>
    </div>
</div>
```

## Forms to Update (22 total)

### ✅ Completed:
1. BuyPlotForm.tsx ✅
2. SellPlotForm.tsx ✅

### ⏳ Remaining (20):
3. LeasePlotForm.tsx
4. SoleSellingForm.tsx
5. NewFlatPurchaseForm.tsx
6. ResaleFlatPurchaseForm.tsx
7. UniversalFlatForm.tsx
8. AgentPartnerForm.tsx
9. CompanyPartnershipFormWorking.tsx
10. FarmDevelopmentFormWorking.tsx
11. InvestmentFormWorking.tsx
12. LegalAssistanceForm.tsx
13. NRIServiceFormWorking.tsx
14. PartnershipFormWorking.tsx
15. SiteVisitFormWorking.tsx
16. VastuAdvisoryFormWorking.tsx
17. FarmDevelopmentForm.tsx (if used)
18. InvestmentForm.tsx (if used)
19. NRIServiceForm.tsx (if used)
20. PartnershipForm.tsx (if used)
21. SiteVisitForm.tsx (if used)
22. VastuAdvisoryForm.tsx (if used)

## CSS Already Added
The `.auto-fill-notice` class has been added to `PlotServicesPage.css` and applies to all forms.

## Testing Checklist
After implementing in all forms:
- [ ] Log in as user
- [ ] Navigate to each service form
- [ ] Verify name, email, phone are auto-filled
- [ ] Verify fields are read-only (gray background)
- [ ] Verify blue notice banner appears
- [ ] Verify form submission works correctly
- [ ] Log out and verify fields are editable again
