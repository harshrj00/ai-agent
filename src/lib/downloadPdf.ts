import jsPDF from 'jspdf';
import { StudyPlan, Subject } from '@/types/studyPlan';

export const downloadStudyPlanPdf = (
  plan: StudyPlan,
  subjects: Subject[],
  examDate: string
) => {
  const pdf = new jsPDF();
  const pageWidth = pdf.internal.pageSize.getWidth();
  let yPosition = 20;

  // Title
  pdf.setFontSize(22);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Study Plan', pageWidth / 2, yPosition, { align: 'center' });
  yPosition += 10;

  // Exam date
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`Exam Date: ${new Date(examDate).toLocaleDateString()}`, pageWidth / 2, yPosition, { align: 'center' });
  yPosition += 15;

  // Subjects summary with chapters
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Subjects & Chapters', 14, yPosition);
  yPosition += 8;

  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');

  subjects.forEach((subject) => {
    if (yPosition > 270) {
      pdf.addPage();
      yPosition = 20;
    }
    
    const pendingChapters = subject.chapters.filter(c => !c.completed).length;
    const difficultyLabel = `[${subject.difficulty.toUpperCase()}]`;
    
    pdf.setFont('helvetica', 'bold');
    pdf.text(`• ${subject.name} ${difficultyLabel}`, 14, yPosition);
    yPosition += 5;
    
    pdf.setFont('helvetica', 'normal');
    if (subject.chapters.length > 0) {
      pdf.text(`  Chapters: ${subject.chapters.length} total, ${pendingChapters} pending`, 18, yPosition);
      yPosition += 4;
      
      subject.chapters.forEach((chapter) => {
        if (yPosition > 270) {
          pdf.addPage();
          yPosition = 20;
        }
        const status = chapter.completed ? '[x]' : '[ ]';
        pdf.text(`    ${status} ${chapter.name}`, 22, yPosition);
        yPosition += 4;
      });
    }
    yPosition += 3;
  });

  yPosition += 10;

  // Daily Schedule
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Daily Schedule', 14, yPosition);
  yPosition += 10;

  const days = Object.keys(plan);
  
  days.forEach((day) => {
    if (yPosition > 250) {
      pdf.addPage();
      yPosition = 20;
    }

    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text(day, 14, yPosition);
    yPosition += 6;

    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');

    const dayPlan = plan[day];
    Object.entries(dayPlan).forEach(([activity, duration]) => {
      if (activity !== 'Motivation') {
        if (yPosition > 270) {
          pdf.addPage();
          yPosition = 20;
        }
        pdf.text(`  □ ${activity}: ${duration}`, 18, yPosition);
        yPosition += 5;
      }
    });

    // Add motivation quote
    if (dayPlan.Motivation) {
      if (yPosition > 265) {
        pdf.addPage();
        yPosition = 20;
      }
      pdf.setFont('helvetica', 'italic');
      pdf.setFontSize(9);
      const motivationLines = pdf.splitTextToSize(`"${dayPlan.Motivation}"`, pageWidth - 40);
      pdf.text(motivationLines, 18, yPosition);
      yPosition += motivationLines.length * 4 + 2;
    }

    yPosition += 5;
  });

  // Footer
  pdf.setFontSize(8);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`Generated on ${new Date().toLocaleDateString()}`, pageWidth / 2, 290, { align: 'center' });

  // Download
  pdf.save('study-plan.pdf');
};
