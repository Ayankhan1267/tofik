import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';

const PRIMARY_BG = '#009399';
const HEADING_COLOR = '#C7F5F1';
const TEXT_COLOR = '#333333';
const BORDER_COLOR = '#DDDDDD';

const formatLabel = (key) => {
    if (!key) return '';
    const result = key.replace(/([A-Z])/g, ' $1');
    return result.charAt(0).toUpperCase() + result.slice(1);
};

const generateSpecialistSkinProfilePDF = async (data, logoUrl = null, filename = 'Specialist_SkinProfile.pdf') => {
    const { consultation, skinProfile } = data;
    const patient = consultation?.user;
    const assignedSpecialist = consultation?.assignedSpecialist;
    const patientFullName = consultation?.fullName || 
        (patient?.firstName && patient?.lastName ? `${patient.firstName} ${patient.lastName}` : 
        patient?.firstName || patient?.lastName || 'N/A');

    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;
    const margin = 10;
    let yPos = 0;

    // ====== HEADER SECTION ======
    doc.setFillColor(PRIMARY_BG);
    doc.rect(0, 0, pageWidth, 35, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('Rabt Naturals Skin Profile', pageWidth / 2, 15, { align: 'center' });
    
    const subtitleText = 'Personalized Skincare & Wellness';
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const textWidth = doc.getTextWidth(subtitleText);
    const padding = 8;
    const boxWidth = textWidth + (padding * 2);
    const boxX = (pageWidth - boxWidth) / 2;

    doc.setFillColor(HEADING_COLOR);
    doc.roundedRect(boxX, 20, boxWidth, 8, 4 , 4 , 'F');
    doc.setTextColor(PRIMARY_BG);
    doc.text(subtitleText, boxX + boxWidth / 2, 25, { align: 'center' });
    
    yPos = 40;

    // ====== SECTION: PERSONAL DETAILS ======
    doc.setFillColor(PRIMARY_BG);
    doc.roundedRect(margin, yPos, pageWidth - 2 * margin, 10 , 2, 2, 'F');
    doc.setTextColor(HEADING_COLOR);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Personal Details', margin + 5, yPos + 6.5);
    yPos += 15;

    const personalData = [
        ['Name', patientFullName],
        ['Age', consultation?.age || 'N/A'],
        ['Email', patient?.email || 'N/A'],
        ['Phone', patient?.phoneNumber || 'N/A'],
        ['Consultation Date', consultation?.scheduledDate ? format(new Date(consultation.scheduledDate), 'MMM dd, yyyy') : 'N/A'],
        ['Consultation Time', consultation?.scheduledTime || 'N/A']
    ];

    autoTable(doc, {
        startY: yPos,
        head: [],
        body: personalData,
        margin: { left: margin, right: margin },
        styles: { 
            fontSize: 10, 
            cellPadding: 3,
            textColor: TEXT_COLOR
        },
        columnStyles: {
            0: { fontStyle: 'bold', fillColor: '#F5F5F5', cellWidth: 60 },
            1: { cellWidth: 'auto' }
        },
        theme: 'grid',
        headStyles: { fillColor: PRIMARY_BG }
    });
    yPos = doc.lastAutoTable.finalY + 8;

    // ====== SECTION: CONSULTANT DETAILS ======
    if (assignedSpecialist) {
        doc.setFillColor(PRIMARY_BG);
        doc.roundedRect(margin, yPos, pageWidth - 2 * margin, 10 , 2, 2, 'F');
        doc.setTextColor(HEADING_COLOR);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('Consultant Details', margin + 5, yPos + 6.5);
        yPos += 15;

        const consultantData = [
            ['Specialist Name', assignedSpecialist.name || 'N/A'],
            ['Email', assignedSpecialist.email || 'N/A'],
            ['Phone', assignedSpecialist.phoneNumber || 'N/A'],
            ['Assigned Date', consultation?.acceptedAt ? format(new Date(consultation.acceptedAt), 'MMM dd, yyyy h:mm a') : 'N/A'],
            ['Consultation Number', consultation?.consultationNumber || 'N/A']
        ];

        autoTable(doc, {
            startY: yPos,
            body: consultantData,
            margin: { left: margin, right: margin },
            styles: { 
                fontSize: 10, 
                cellPadding: 3,
                textColor: TEXT_COLOR
            },
            columnStyles: {
                0: { fontStyle: 'bold', fillColor: '#F5F5F5', cellWidth: 60 },
                1: { cellWidth: 'auto' }
            },
            theme: 'grid'
        });
        yPos = doc.lastAutoTable.finalY + 8;
    }

    // ====== SECTION: SKIN DETAILS BY SPECIALIST ======
    const getSpecialistSkinDetails = (data) => {
        if (!data) return [];
        let items = [];
        if (data.customFields && Array.isArray(data.customFields)) {
            items = data.customFields;
        } else if (typeof data === 'object' && !Array.isArray(data)) {
            items = Object.entries(data).map(([key, value]) => ({ key, value }));
        }
        return items.filter(item => {
            if (['_id', 'updatedAt', 'updatedBy', '__v', 'customFields'].includes(item.key)) return false;
            if (Array.isArray(item.value) && item.value.length === 0) return false;
            if (item.value === null || item.value === undefined || item.value === '') return false;
            return true;
        });
    };

    const specialistSkinDetails = getSpecialistSkinDetails(skinProfile?.specialistUpdatedData);
    const specialistSkinRoutine = skinProfile?.skinRoutine;
    
    // Check if there is any specialist data
    let hasSpecialistRoutine = false;
    if (specialistSkinRoutine) {
        hasSpecialistRoutine = (specialistSkinRoutine.morning?.length > 0) || 
                               (specialistSkinRoutine.evening?.length > 0) || 
                               (specialistSkinRoutine.night?.length > 0);
    }
    const hasSpecialistData = specialistSkinDetails.length > 0 || hasSpecialistRoutine;

    if (!hasSpecialistData) {
        if (yPos > pageHeight - 30) {
            doc.addPage();
            yPos = 15;
        }
        doc.setFillColor('#FFF8EE'); 
        doc.setDrawColor('#FFD28F');
        doc.roundedRect(margin, yPos, pageWidth - 2 * margin, 20 , 2, 2, 'FD');
        doc.setTextColor('#B26A00');
        doc.setFontSize(12);
        doc.setFont('helvetica', 'italic');
        doc.text('Note: No Specialist Data Available', pageWidth / 2, yPos + 11.5, { align: 'center' });
        yPos += 28;
    }

    if (specialistSkinDetails.length > 0) {
        if (yPos > pageHeight - 40) {
            doc.addPage();
            yPos = 15;
        }

        doc.setFillColor(PRIMARY_BG);
        doc.roundedRect(margin, yPos, pageWidth - 2 * margin, 10 , 2, 2, 'F');
        doc.setTextColor(HEADING_COLOR);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text("Skin Details by Specialist", margin + 5, yPos + 6.5);
        yPos += 15;

        const skinDetailsData = specialistSkinDetails.map(item => [
            formatLabel(item.key),
            Array.isArray(item.value) ? item.value.join(', ') : String(item.value)
        ]);

        autoTable(doc, {
            startY: yPos,
            body: skinDetailsData,
            margin: { left: margin, right: margin },
            styles: { 
                fontSize: 10, 
                cellPadding: 3,
                textColor: TEXT_COLOR
            },
            columnStyles: {
                0: { fontStyle: 'bold', fillColor: '#F5F5F5', cellWidth: 60 },
                1: { cellWidth: 'auto' }
            },
            theme: 'grid'
        });
        yPos = doc.lastAutoTable.finalY + 8;
    }

    // ====== SECTION: ROUTINE BY SPECIALIST ======
    if (specialistSkinRoutine) {
        const routines = [
            { name: 'Morning Routine', steps: specialistSkinRoutine.morning || [] },
            { name: 'Evening Routine', steps: specialistSkinRoutine.evening || [] },
            { name: 'Night Routine', steps: specialistSkinRoutine.night || [] }
        ];

        routines.forEach(routine => {
            if (routine.steps.length > 0) {
                if (yPos > pageHeight - 50) {
                    doc.addPage();
                    yPos = 15;
                }

                doc.setFillColor(PRIMARY_BG);
                doc.roundedRect(margin, yPos, pageWidth - 2 * margin, 10 , 2, 2, 'F');
                doc.setTextColor(HEADING_COLOR);
                doc.setFontSize(14);
                doc.setFont('helvetica', 'bold');
                doc.text(`Routine by Specialist - ${routine.name}`, margin + 5, yPos + 6.5);
                yPos += 15;

                const routineData = routine.steps.map(step => [
                    `Step ${step.step}`,
                    step.description || '',
                    step.recommendedProduct?.name || step.productType || 'N/A'
                ]);

                autoTable(doc, {
                    startY: yPos,
                    head: [['Step', 'Description', 'Product']],
                    body: routineData,
                    margin: { left: margin, right: margin },
                    styles: { 
                        fontSize: 9, 
                        cellPadding: 3,
                        textColor: TEXT_COLOR
                    },
                    headStyles: {
                        fillColor: "#D9D9D9",
                        textColor: "#000",
                        fontStyle: 'bold'
                    },
                    columnStyles: {
                        0: { cellWidth: 20, fontStyle: 'bold' },
                        1: { cellWidth: 90 },
                        2: { cellWidth: 'auto' }
                    },
                    theme: 'grid'
                });
                yPos = doc.lastAutoTable.finalY + 8;
            }
        });
    }

    // ====== AI GENERATED DATA ======
    const aiDataArray = [];
    if (skinProfile?.aiExtractedData) {
        const aiData = skinProfile.aiExtractedData;
        Object.keys(aiData).forEach(key => {
            if (['_id', '__v', 'updatedAt'].includes(key)) return;
            const value = aiData[key];
            if (value && value !== '' && !(Array.isArray(value) && value.length === 0)) {
                aiDataArray.push([
                    formatLabel(key),
                    Array.isArray(value) ? value.join(', ') : String(value)
                ]);
            }
        });
    }

    const hasAiRecommendations = skinProfile?.aiRecommendations && skinProfile.aiRecommendations.length > 0;
    const hasAiData = aiDataArray.length > 0 || hasAiRecommendations;

    if (!hasAiData) {
        if (yPos > pageHeight - 30) {
            doc.addPage();
            yPos = 15;
        }
        doc.setFillColor('#FFF8EE'); 
        doc.setDrawColor('#FFD28F');
        doc.roundedRect(margin, yPos, pageWidth - 2 * margin, 20 , 2, 2, 'FD');
        doc.setTextColor('#B26A00');
        doc.setFontSize(12);
        doc.setFont('helvetica', 'italic');
        doc.text('Note: No AI Data Available', pageWidth / 2, yPos + 11.5, { align: 'center' });
        yPos += 28;
    }

    if (aiDataArray.length > 0) {
        if (yPos > pageHeight - 40) {
            doc.addPage();
            yPos = 15;
        }

        doc.setFillColor(PRIMARY_BG);
        doc.roundedRect(margin, yPos, pageWidth - 2 * margin, 10 , 2, 2, 'F');
        doc.setTextColor(HEADING_COLOR);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('AI Generated Analysis', margin + 5, yPos + 6.5);
        yPos += 15;

        autoTable(doc, {
            startY: yPos,
            body: aiDataArray,
            margin: { left: margin, right: margin },
            styles: { 
                fontSize: 10, 
                cellPadding: 3,
                textColor: TEXT_COLOR
            },
            columnStyles: {
                0: { fontStyle: 'bold', fillColor: '#F5F5F5', cellWidth: 60 },
                1: { cellWidth: 'auto' }
            },
            theme: 'grid'
        });
        yPos = doc.lastAutoTable.finalY + 8;
    }

    // AI RECOMMENDED PRODUCTS
    if (hasAiRecommendations) {
        if (yPos > pageHeight - 40) {
            doc.addPage();
            yPos = 15;
        }

        doc.setFillColor(PRIMARY_BG);
        doc.roundedRect(margin, yPos, pageWidth - 2 * margin, 10 , 2, 2, 'F');
        doc.setTextColor(HEADING_COLOR);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('AI Recommended Products', margin + 5, yPos + 6.5);
        yPos += 15;

        const productData = skinProfile.aiRecommendations.map(product => [
            product.product?.name || 'N/A',
            product.reason || 'No description available'
        ]);

        autoTable(doc, {
            startY: yPos,
            head: [['Product', 'Reason']],
            body: productData,
            margin: { left: margin, right: margin },
            styles: { 
                fontSize: 9, 
                cellPadding: 3,
                textColor: TEXT_COLOR
            },
            headStyles: {
                fillColor: "#D9D9D9",
                textColor: "#000",
                fontStyle: 'bold'
            },
            columnStyles: {
                0: { cellWidth: 50, fontStyle: 'bold' },
                1: { cellWidth: 'auto' }
            },
            theme: 'grid'
        });
        yPos = doc.lastAutoTable.finalY + 8;
    }

    // ====== FOOTER ======
    const finalYPos = yPos + 15; 
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.setFont('helvetica', 'normal');
    doc.text('Rabt Naturals – Personalized Care, Naturally.', pageWidth / 2, finalYPos, { align: 'center' });
    doc.text('copyright@rabtnaturals.com', pageWidth / 2, finalYPos + 4, { align: 'center' });

    doc.save(filename);
};

export default generateSpecialistSkinProfilePDF;
