// Űrlap validációs JavaScript
$(document).ready(function() {
    // Form elemek kiválasztása
    const form = $('#adoption-form');
    const submitBtn = form.find('button[type="submit"]');
    const clearBtn = $('#clear-form');
    
    // Validációs szabályok
    const validationRules = {
        fullname: {
            required: true,
            minLength: 2,
            pattern: /^[a-zA-ZáéíóöőúüűÁÉÍÓÖŐÚÜŰ\s]+$/,
            message: 'Kérjük, adjon meg egy érvényes nevet (legalább 2 karakter, csak betűk)'
        },
        email: {
            required: true,
            pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            message: 'Kérjük, adjon meg egy érvényes email címet'
        },
        phone: {
            required: true,
            pattern: /^(\+36|06)?[1-9][0-9]{7,8}$/,
            message: 'Kérjük, adjon meg egy érvényes magyar telefonszámot'
        },
        city: {
            required: false,
            minLength: 2,
            message: 'Kérjük, adjon meg egy városnevet'
        },
        housing: {
            required: true,
            message: 'Kérjük, válasszon lakás típust'
        },
        preferredDate: {
            required: true,
            futureDate: true,
            message: 'Kérjük, válasszon egy jövőbeli dátumot'
        },
        motivation: {
            required: true,
            minLength: 20,
            message: 'Kérjük, írjon legalább 20 karaktert a motivációról'
        }
    };
    
    // Validációs függvények
    function validateField(fieldName, value) {
        const rules = validationRules[fieldName];
        if (!rules) return true;
        
        // Kötelező mező ellenőrzése
        if (rules.required && (!value || value.trim() === '')) {
            return {
                valid: false,
                message: 'Ez a mező kötelező'
            };
        }
        
        // Ha nincs érték és nem kötelező, akkor valid
        if (!value || value.trim() === '') {
            return { valid: true };
        }
        
        // Minimum hossz ellenőrzése
        if (rules.minLength && value.length < rules.minLength) {
            return {
                valid: false,
                message: `Legalább ${rules.minLength} karaktert adjon meg`
            };
        }
        
        // Pattern ellenőrzése
        if (rules.pattern && !rules.pattern.test(value)) {
            return {
                valid: false,
                message: rules.message
            };
        }
        
        // Jövőbeli dátum ellenőrzése
        if (rules.futureDate && fieldName === 'preferredDate') {
            const selectedDate = new Date(value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (selectedDate < today) {
                return {
                    valid: false,
                    message: 'Kérjük, válasszon egy jövőbeli dátumot'
                };
            }
        }
        
        return { valid: true };
    }
    
    // Mező validálása és stílus frissítése
    function validateAndStyleField(field) {
        const fieldName = field.attr('name') || field.attr('id');
        const value = field.val();
        
        // Radio buttonok speciális kezelése
        if (field.attr('type') === 'radio') {
            const radioGroup = $(`input[name="${fieldName}"]`);
            const checkedValue = radioGroup.filter(':checked').val();
            const result = validateField(fieldName, checkedValue);
            
            // Radio group stílus frissítése
            radioGroup.closest('.form-group').find('.error-message').remove();
            radioGroup.removeClass('error valid');
            
            if (!result.valid) {
                radioGroup.addClass('error');
                radioGroup.closest('.form-group').append(`<div class="error-message">${result.message}</div>`);
            } else if (checkedValue) {
                radioGroup.addClass('valid');
            }
            
            return result.valid;
        }
        
        // Checkboxok speciális kezelése
        if (field.attr('type') === 'checkbox') {
            const checkboxGroup = $(`input[name="${fieldName}"]`);
            const checkedBoxes = checkboxGroup.filter(':checked');
            
            // Checkboxok esetében nem kötelező validáció
            checkboxGroup.removeClass('error valid');
            checkboxGroup.closest('.form-group').find('.error-message').remove();
            
            if (checkedBoxes.length > 0) {
                checkboxGroup.addClass('valid');
            }
            
            return true;
        }
        
        // Normál mezők validálása
        const result = validateField(fieldName, value);
        
        // Hibaüzenet eltávolítása
        field.siblings('.error-message').remove();
        field.removeClass('error valid');
        
        if (!result.valid) {
            field.addClass('error');
            field.after(`<div class="error-message">${result.message}</div>`);
        } else if (value && value.trim() !== '') {
            field.addClass('valid');
        }
        
        return result.valid;
    }
    
    // Teljes form validálása
    function validateForm() {
        let isFormValid = true;
        
        // Minden input mező validálása
        form.find('input, textarea, select').each(function() {
            const field = $(this);
            const fieldValid = validateAndStyleField(field);
            if (!fieldValid) {
                isFormValid = false;
            }
        });
        
        return isFormValid;
    }
    
    // Real-time validáció minden mezőn
    form.find('input, textarea, select').on('blur change', function() {
        validateAndStyleField($(this));
    });
    
    // Form submit kezelése
    form.on('submit', function(e) {
        e.preventDefault();
        
        const isFormValid = validateForm();
        
        if (isFormValid) {
            // Sikeres validáció - form elküldése szimulálása
            showSuccessMessage();
        } else {
            // Hibás validáció - első hiba mezőre fókusz
            const firstError = form.find('.error').first();
            if (firstError.length) {
                firstError.focus();
                $('html, body').animate({
                    scrollTop: firstError.offset().top - 100
                }, 500);
            }
        }
    });
    
    // Sikeres üzenet megjelenítése
    function showSuccessMessage() {
        const successMessage = $('#success-message');
        successMessage.show();
        
        // Form elrejtése
        form.hide();
        
        // Scroll a sikeres üzenetre
        $('html, body').animate({
            scrollTop: successMessage.offset().top - 100
        }, 500);
        
        // Sikeres üzenet animációja
        successMessage.css({
            opacity: 0,
            transform: 'translateY(20px)'
        }).animate({
            opacity: 1
        }, 500).css('transform', 'translateY(0)');
    }
    
    // Form törlése
    clearBtn.on('click', function() {
        if (confirm('Biztosan törölni szeretné az űrlap összes adatát?')) {
            form[0].reset();
            
            // Összes hibaüzenet és stílus eltávolítása
            form.find('.error-message').remove();
            form.find('input, textarea, select').removeClass('error valid');
            
            // Success message elrejtése és form megjelenítése
            $('#success-message').hide();
            form.show();
            
            // Első mezőre fókusz
            form.find('input').first().focus();
        }
    });
    
    // Színválasztó interaktivitás
    $('#favorite-color').on('change', function() {
        const color = $(this).val();
        $(this).css('border-color', color);
        
        // Színválasztó környezetének színének változtatása
        $(this).closest('.form-group').css('border-left', `4px solid ${color}`);
    });
    
    // Dátum választó korlátozása
    $('#preferred-date').attr('min', new Date().toISOString().split('T')[0]);
    
    // Form progress követése (opcionális)
    function updateFormProgress() {
        const totalFields = form.find('input[required], textarea[required], select[required]').length;
        const filledFields = form.find('input[required], textarea[required], select[required]').filter(function() {
            const field = $(this);
            if (field.attr('type') === 'radio') {
                return $(`input[name="${field.attr('name')}"]:checked`).length > 0;
            }
            return field.val() && field.val().trim() !== '';
        }).length;
        
        const progress = (filledFields / totalFields) * 100;
        
        // Progress bar frissítése (ha létezik)
        if ($('.progress-fill').length) {
            $('.progress-fill').css('width', progress + '%');
        }
    }
    
    // Progress frissítése változásokkor
    form.find('input, textarea, select').on('change input', updateFormProgress);
    
    // Kezdeti progress
    updateFormProgress();
    
    // Console log a fejlesztéshez
    console.log('Űrlap validáció inicializálva');
    console.log('Validációs szabályok:', validationRules);
});
