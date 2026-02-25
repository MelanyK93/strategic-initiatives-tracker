import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { jsPDF } from 'npm:jspdf@2.5.2';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { filters } = await req.json();
        
        // Fetch all initiatives
        let initiatives = await base44.entities.Initiative.list("-created_date", 500);

        // Apply filters
        if (filters) {
            initiatives = initiatives.filter((i) => {
                const search = filters.search?.toLowerCase() || "";
                const matchSearch = !search ||
                    i.title?.toLowerCase().includes(search) ||
                    i.action?.toLowerCase().includes(search) ||
                    i.responsible?.toLowerCase().includes(search) ||
                    i.area?.toLowerCase().includes(search) ||
                    i.country?.toLowerCase().includes(search);
                const matchStatus = filters.status === "all" || i.status === filters.status;
                const matchPriority = filters.priority === "all" || i.priority === filters.priority;
                const matchArea = filters.area === "all" || i.area === filters.area;
                const matchCountry = filters.country === "all" || i.country === filters.country;
                const matchTimeline = filters.timeline === "all" || i.timeline === filters.timeline;
                return matchSearch && matchStatus && matchPriority && matchArea && matchCountry && matchTimeline;
            });
        }

        const doc = new jsPDF({ orientation: 'landscape' });

        // Title
        doc.setFontSize(18);
        doc.text('LATAM Action Plan 2026 - Summary', 20, 20);

        doc.setFontSize(10);
        doc.text(`Generado: ${new Date().toLocaleDateString('es-MX')}`, 20, 28);
        doc.text(`Total de acciones: ${initiatives.length}`, 20, 34);

        // Status labels map
        const statusLabels = {
            not_started: 'Sin iniciar',
            in_progress: 'En progreso',
            completed: 'Completado',
            at_risk: 'En riesgo',
            blocked: 'Bloqueado'
        };

        const priorityLabels = {
            high: 'Alta',
            medium: 'Media',
            low: 'Baja'
        };

        // Table
        let y = 45;
        const lineHeight = 8;
        const pageHeight = doc.internal.pageSize.height;

        // Table headers
        doc.setFontSize(9);
        doc.setFont(undefined, 'bold');
        doc.text('Título', 15, y);
        doc.text('Área', 75, y);
        doc.text('País', 110, y);
        doc.text('Responsable', 135, y);
        doc.text('Estado', 175, y);
        doc.text('Prioridad', 210, y);
        doc.text('Progreso', 240, y);
        doc.text('Timeline', 265, y);
        
        y += 2;
        doc.line(15, y, 285, y);
        y += 5;

        doc.setFont(undefined, 'normal');
        doc.setFontSize(8);

        initiatives.forEach((initiative) => {
            if (y > pageHeight - 20) {
                doc.addPage();
                y = 20;
            }

            const title = (initiative.title || '').substring(0, 30);
            const area = (initiative.area || '—').substring(0, 15);
            const country = (initiative.country || '—').substring(0, 12);
            const responsible = (initiative.responsible || '—').substring(0, 18);
            const status = statusLabels[initiative.status] || '—';
            const priority = priorityLabels[initiative.priority] || '—';
            const progress = `${initiative.progress || 0}%`;
            const timeline = initiative.timeline || '—';

            doc.text(title, 15, y);
            doc.text(area, 75, y);
            doc.text(country, 110, y);
            doc.text(responsible, 135, y);
            doc.text(status, 175, y);
            doc.text(priority, 210, y);
            doc.text(progress, 240, y);
            doc.text(timeline, 265, y);

            y += lineHeight;
        });

        const pdfBytes = doc.output('arraybuffer');

        return new Response(pdfBytes, {
            status: 200,
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename=LATAM_Action_Plan_Summary_${new Date().toISOString().split('T')[0]}.pdf`
            }
        });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});