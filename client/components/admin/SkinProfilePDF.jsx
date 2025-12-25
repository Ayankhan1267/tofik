'use client'

import jsPDF from 'jspdf'
import { format } from 'date-fns'

const generateSkinProfilePDF = async (data, type, logoUrl, fileName) => {
    const { consultation, skinProfile } = data;
    if (!consultation || !skinProfile) {
        console.error("Missing consultation or skinProfile data for PDF generation.");
        alert("Missing required data to generate PDF.");
        return;
    }

    const doc = new jsPDF('p', 'pt', 'a4');
    const margin = 40;
    let y = margin;
    const pageWidth = doc.internal.pageSize.getWidth();
    const domain = typeof window !== 'undefined' ? window.location.origin : 'https://www.rabtnaturals.com'; // Use actual domain or a placeholder

    // --- Data Preparation ---
    const patientFullName = consultation.fullName || (consultation.user?.firstName && consultation.user?.lastName ? `${consultation.user.firstName} ${consultation.user.lastName}` : consultation.user?.firstName || consultation.user?.lastName || 'N/A');
    const patientEmail = consultation.user?.email || 'N/A';
    const patientPhone = consultation.user?.phoneNumber || 'N/A';
    const patientAge = consultation.age || 'N/A';
    const consultationNumber = consultation.consultationNumber;
    const assignedSpecialistName = consultation.assignedSpecialist?.name || 'N/A';
    const assignedSpecialistEmail = consultation.assignedSpecialist?.email || 'N/A';
    
    const aiExtractedData = skinProfile.aiExtractedData;
    const aiRecommendations = skinProfile.aiRecommendations;
    const specialistUpdatedData = skinProfile.specialistUpdatedData;
    const specialistSkinRoutine = skinProfile.skinRoutine;

    const getSpecialistSkinDetails = (data) => {
        if (!data) return [];
        let items = [];
        if (data.customFields && Array.isArray(data.customFields)) {
            items = data.customFields;
        } else if (typeof data === 'object' && !Array.isArray(data)) {
            items = Object.entries(data).map(([key, value]) => ({ key, value }));
        }
        return items
            .filter(item => {
                if (['_id', 'updatedAt', 'updatedBy', '__v', 'customFields'].includes(item.key)) return false;
                if (Array.isArray(item.value) && item.value.length === 0) return false;
                if (item.value === null || item.value === undefined || item.value === '') return false;
                return true;
            })
            .map(item => [item.key, item.value]);
    };

    const filteredSpecialistSkinData = getSpecialistSkinDetails(specialistUpdatedData);
    
    // --- Helper Functions ---
    const checkNewPage = (heightNeeded) => {
        if (y + heightNeeded > doc.internal.pageSize.getHeight() - margin) {
            doc.addPage();
            y = margin;
        }
    };

    const addSectionTitle = (title, color) => {
        checkNewPage(40);
        y += 20;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.setTextColor(color);
        doc.text(title, margin, y);
        y += 15;
    };

    const addKeyValuePair = (key, value) => {
        checkNewPage(15);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor('#374151'); // gray-700
        doc.text(`${key}:`, margin, y);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor('#1f2937'); // gray-800
        const valueX = margin + 120; // Adjust for alignment
        doc.text(String(value), valueX, y, { maxWidth: pageWidth - valueX - margin });
        const valueHeight = doc.getTextDimensions(String(value), { maxWidth: pageWidth - valueX - margin }).h;
        y += valueHeight + 5;
    };
    
    const formatLabel = (key) => {
        if (!key) return ''
        const result = key.replace(/([A-Z])/g, ' $1')
        return result.charAt(0).toUpperCase() + result.slice(1)
    }

    // --- PDF Header ---
    doc.addImage(logoUrl, 'PNG', margin, margin - 10, 60, 60);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(24);
    doc.setTextColor('#0f766e'); // teal-700
    doc.text('Skin Profile Report', pageWidth / 2, margin + 30, { align: 'center' });
    y = margin + 70;

    // --- Patient & Consultation Details ---
    addSectionTitle('Consultation Overview', '#0d9488'); // teal-600
    addKeyValuePair('Patient Name', patientFullName);
    addKeyValuePair('Email', patientEmail);
    addKeyValuePair('Phone', patientPhone);
    addKeyValuePair('Age', patientAge);
    addKeyValuePair('Consultation ID', consultationNumber);
    addKeyValuePair('Status', consultation.status.charAt(0).toUpperCase() + consultation.status.slice(1));
    addKeyValuePair('Scheduled', `${format(new Date(consultation.scheduledDate), 'MMM dd, yyyy')} at ${consultation.scheduledTime}`);
    addKeyValuePair('Assigned Specialist', assignedSpecialistName);
    addKeyValuePair('Specialist Email', assignedSpecialistEmail);

    // --- NEW ORDER: Specialist's Details First ---
    if (filteredSpecialistSkinData.length > 0) {
        addSectionTitle('Skin Details by specialist\'s', '#2563eb'); // blue-600
        filteredSpecialistSkinData.forEach(([key, value]) => {
            addKeyValuePair(formatLabel(key), Array.isArray(value) ? value.join(', ') : value);
        });
    }

    // --- Specialist's Routine ---
    if (specialistSkinRoutine && (specialistSkinRoutine.morning?.length > 0 || specialistSkinRoutine.evening?.length > 0 || specialistSkinRoutine.night?.length > 0)) {
        addSectionTitle('Routine by specialist\'s', '#2563eb');
        ['morning', 'evening', 'night'].forEach(routineType => {
            const steps = specialistSkinRoutine[routineType];
            if (steps?.length > 0) {
                checkNewPage(30);
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(12);
                doc.setTextColor('#1f2937');
                doc.text(`${routineType.charAt(0).toUpperCase() + routineType.slice(1)} Routine`, margin, y);
                y += 15;

                steps.forEach(step => {
                    checkNewPage(40);
                    doc.setFont('helvetica', 'bold');
                    doc.setFontSize(10);
                    doc.text(`Step ${step.step}: ${step.productType}`, margin + 10, y);
                    y += 12;

                    doc.setFont('helvetica', 'normal');
                    doc.setFontSize(9);
                    doc.setTextColor('#4b5563');
                    const descHeight = doc.getTextDimensions(step.description, { maxWidth: pageWidth - margin * 2 - 20 }).h;
                    doc.text(step.description, margin + 20, y, { maxWidth: pageWidth - margin * 2 - 20 });
                    y += descHeight + 5;
                    
                    if (step.recommendedProduct?.name) {
                        const productText = `Recommended Product: ${step.recommendedProduct.name}`;
                        const productUrl = `${domain}/products/${step.recommendedProduct.slug}/${step.recommendedProduct._id}`;
                        
                        doc.setTextColor('#2563eb'); // Blue for link
                        const productTextX = margin + 20;
                        const productTextY = y;
                        const productTextWidth = doc.getTextDimensions(productText).w;
                        const productTextHeight = doc.getTextDimensions(productText).h;

                        doc.text(productText, productTextX, productTextY);
                                    doc.link(productTextX, productTextY - productTextHeight + 2, productTextWidth, productTextHeight + 2, { url: productUrl });
                        doc.setTextColor('#4b5563'); // Reset color
                        y += 12;
                    }
                });
            }
        });
    }

    // --- AI Analysis (Conditional) ---
    if (type === 'complete' && aiExtractedData) {
        addSectionTitle('AI Generated Analysis', '#0d9488');
        Object.entries(aiExtractedData).filter(([key]) => key !== 'extractedAt').forEach(([key, value]) => {
            addKeyValuePair(formatLabel(key), Array.isArray(value) ? value.join(', ') : value);
        });
    }

    // --- AI Recommendations (Conditional) ---
    if (type === 'complete' && aiRecommendations?.length > 0) {
        addSectionTitle('AI Recommended Products', '#0d9488');
        aiRecommendations.forEach(rec => {
            checkNewPage(40);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(11);
            
            const productText = `Recommended Product: ${rec.product.name}`;
            const productUrl = `${domain}/products/${rec.product.slug}/${rec.product._id}`;
            
            doc.setTextColor('#2563eb'); // Blue for link
            const productTextX = margin;
            const productTextY = y;
            const productTextWidth = doc.getTextDimensions(productText).w;
            const productTextHeight = doc.getTextDimensions(productText).h;

            doc.text(productText, productTextX, productTextY);
                        doc.link(productTextX, productTextY - productTextHeight + 2, productTextWidth, productTextHeight + 2, { url: productUrl });
            doc.setTextColor('#4b5563'); // Reset color
            y += 12;

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(9);
            doc.setTextColor('#4b5563');
            const reasonHeight = doc.getTextDimensions(rec.reason, { maxWidth: pageWidth - margin * 2 - 10 }).h;
            doc.text(rec.reason, margin + 10, y, { maxWidth: pageWidth - margin * 2 - 10 });
            y += reasonHeight + 8;
        });
    }

    // --- Footer ---
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor('#6b7280');
        const footerText = `Page ${i} of ${pageCount} | Rabt Naturals © ${new Date().getFullYear()}`;
        doc.text(footerText, pageWidth / 2, doc.internal.pageSize.getHeight() - 20, { align: 'center' });
    }

    doc.save(fileName);
};

export default generateSkinProfilePDF;
