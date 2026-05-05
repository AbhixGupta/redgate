#!/usr/bin/env python3
"""
Session Tracker - Manager Promotion Guide
Quick reference for promoting users to manager role
"""

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from datetime import datetime

def create_manager_guide():
    # Create PDF
    filename = "/tmp/Promote_User_to_Manager_Guide.pdf"
    doc = SimpleDocTemplate(filename, pagesize=letter,
                          rightMargin=72, leftMargin=72,
                          topMargin=72, bottomMargin=50)

    # Container for elements
    elements = []

    # Styles
    styles = getSampleStyleSheet()

    # Custom styles
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=22,
        textColor=colors.HexColor('#2c3e50'),
        spaceAfter=20,
        alignment=TA_CENTER,
        fontName='Helvetica-Bold'
    )

    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading2'],
        fontSize=15,
        textColor=colors.HexColor('#34495e'),
        spaceAfter=10,
        spaceBefore=15,
        fontName='Helvetica-Bold'
    )

    subheading_style = ParagraphStyle(
        'CustomSubHeading',
        parent=styles['Heading3'],
        fontSize=13,
        textColor=colors.HexColor('#7f8c8d'),
        spaceAfter=8,
        spaceBefore=10,
        fontName='Helvetica-Bold'
    )

    normal_style = ParagraphStyle(
        'CustomNormal',
        parent=styles['Normal'],
        fontSize=11,
        textColor=colors.HexColor('#2c3e50'),
        spaceAfter=8,
        leading=14
    )

    code_style = ParagraphStyle(
        'Code',
        parent=styles['Code'],
        fontSize=9,
        textColor=colors.HexColor('#c0392b'),
        fontName='Courier',
        backColor=colors.HexColor('#f8f9fa'),
        leftIndent=15,
        rightIndent=15,
        spaceAfter=10,
        spaceBefore=5,
        borderWidth=1,
        borderColor=colors.HexColor('#dee2e6'),
        borderPadding=10
    )

    note_style = ParagraphStyle(
        'Note',
        parent=normal_style,
        fontSize=10,
        textColor=colors.HexColor('#856404'),
        backColor=colors.HexColor('#fff3cd'),
        borderWidth=1,
        borderColor=colors.HexColor('#ffc107'),
        borderPadding=10,
        leftIndent=10,
        rightIndent=10
    )

    # Title
    elements.append(Paragraph("Session Tracker", title_style))
    elements.append(Paragraph("Promoting Users to Manager", heading_style))
    elements.append(Spacer(1, 0.2*inch))

    # Document info
    info_text = f"Quick Reference Guide | {datetime.now().strftime('%B %d, %Y')}"
    elements.append(Paragraph(info_text, ParagraphStyle('Center', parent=normal_style, alignment=TA_CENTER, fontSize=10)))
    elements.append(Spacer(1, 0.4*inch))

    # ===== INTRODUCTION =====
    elements.append(Paragraph("Overview", heading_style))
    elements.append(Paragraph(
        "This guide provides step-by-step instructions for promoting users to the manager role in Session Tracker. "
        "Managers have additional privileges including access to team dashboards, analytics, and the ability to "
        "export reports.",
        normal_style
    ))
    elements.append(Spacer(1, 0.2*inch))

    # Role comparison table
    elements.append(Paragraph("Role Comparison", subheading_style))

    roles_data = [
        ['Feature', 'User', 'Manager'],
        ['Start/End Sessions', '✓', '✓'],
        ['Edit Call Summaries', '✓', '✓'],
        ['Change Severity & Priority', '✓', '✓'],
        ['View Own Sessions', '✓', '✓'],
        ['View Team Sessions', '✗', '✓'],
        ['Manager Dashboard', '✗', '✓'],
        ['Add Manager Comments', '✗', '✓'],
        ['Export Reports (CSV/Excel/PDF)', '✗', '✓'],
        ['Performance Analytics', '✗', '✓'],
    ]

    roles_table = Table(roles_data, colWidths=[3*inch, 1.2*inch, 1.2*inch])
    roles_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#2ecc71')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (0, -1), 'LEFT'),
        ('ALIGN', (1, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 11),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#ecf0f1')),
        ('GRID', (0, 0), (-1, -1), 1, colors.white),
        ('FONTSIZE', (0, 1), (-1, -1), 10),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.HexColor('#ecf0f1'), colors.HexColor('#d5dbdb')]),
        ('TOPPADDING', (0, 1), (-1, -1), 8),
        ('BOTTOMPADDING', (0, 1), (-1, -1), 8),
    ]))
    elements.append(roles_table)
    elements.append(Spacer(1, 0.3*inch))

    # ===== METHOD 1: ADMIN SCRIPT =====
    elements.append(Paragraph("Method 1: Using Admin Script (Recommended)", heading_style))
    elements.append(Paragraph(
        "This is the easiest and safest method to promote users to manager role. "
        "The script provides an interactive menu and handles all database operations automatically.",
        normal_style
    ))
    elements.append(Spacer(1, 0.1*inch))

    elements.append(Paragraph("<b>Step 1:</b> Get the PostgreSQL pod name", subheading_style))
    elements.append(Paragraph(
        "<font face='Courier' size='8'>oc get pods -n session-tracker-prod -l app=postgresql</font>",
        code_style
    ))
    elements.append(Paragraph(
        "Example output: <font face='Courier'>postgresql-64844cb55b-4j2hp</font>",
        normal_style
    ))
    elements.append(Spacer(1, 0.1*inch))

    elements.append(Paragraph("<b>Step 2:</b> Copy the admin script to the PostgreSQL pod", subheading_style))
    elements.append(Paragraph(
        "<font face='Courier' size='8'>oc cp admin_promote_manager.py \\<br/>"
        "  session-tracker-prod/&lt;postgresql-pod-name&gt;:/tmp/</font>",
        code_style
    ))
    elements.append(Paragraph(
        "Replace <b>&lt;postgresql-pod-name&gt;</b> with the actual pod name from Step 1.",
        note_style
    ))
    elements.append(Spacer(1, 0.1*inch))

    elements.append(Paragraph("<b>Step 3:</b> Set environment variables and run the script", subheading_style))
    elements.append(Paragraph(
        "<font face='Courier' size='8'>oc exec -it &lt;postgresql-pod-name&gt; -n session-tracker-prod -- bash -c \"<br/>"
        "export DATABASE_TYPE=postgresql<br/>"
        "export DATABASE_HOST=localhost<br/>"
        "export DATABASE_NAME=sessions<br/>"
        "export DATABASE_USER=sessiontracker<br/>"
        "export DATABASE_PASSWORD=CHANGE_ME_BEFORE_DEPLOY<br/>"
        "python3 /tmp/admin_promote_manager.py\"</font>",
        code_style
    ))
    elements.append(Paragraph(
        "⚠️ <b>Important:</b> Replace <b>CHANGE_ME_BEFORE_DEPLOY</b> with your actual PostgreSQL password.",
        note_style
    ))
    elements.append(Spacer(1, 0.1*inch))

    elements.append(Paragraph("<b>Step 4:</b> Follow the interactive prompts", subheading_style))
    elements.append(Paragraph(
        "The script will:<br/>"
        "1. Display all current users and their roles<br/>"
        "2. Ask you to enter the username to promote<br/>"
        "3. Confirm the promotion<br/>"
        "4. Update the database<br/>"
        "5. Display confirmation message",
        normal_style
    ))
    elements.append(Spacer(1, 0.3*inch))

    # ===== METHOD 2: DIRECT SQL =====
    elements.append(Paragraph("Method 2: Using Direct SQL Commands", heading_style))
    elements.append(Paragraph(
        "For advanced users who prefer direct database access. This method gives you more control "
        "but requires knowledge of SQL commands.",
        normal_style
    ))
    elements.append(Spacer(1, 0.1*inch))

    elements.append(Paragraph("<b>Step 1:</b> Connect to PostgreSQL database", subheading_style))
    elements.append(Paragraph(
        "<font face='Courier' size='8'>oc exec -it &lt;postgresql-pod-name&gt; -n session-tracker-prod -- \\<br/>"
        "  psql -U sessiontracker sessions</font>",
        code_style
    ))
    elements.append(Paragraph(
        "You should see the PostgreSQL prompt: <font face='Courier'>sessions=#</font>",
        normal_style
    ))
    elements.append(Spacer(1, 0.1*inch))

    elements.append(Paragraph("<b>Step 2:</b> List all users", subheading_style))
    elements.append(Paragraph(
        "<font face='Courier' size='8'>SELECT id, username, name, email, role FROM users;</font>",
        code_style
    ))
    elements.append(Paragraph(
        "This displays all users with their current roles. Note the username you want to promote.",
        normal_style
    ))
    elements.append(Spacer(1, 0.1*inch))

    elements.append(Paragraph("<b>Step 3:</b> Promote user to manager", subheading_style))
    elements.append(Paragraph(
        "<font face='Courier' size='8'>UPDATE users SET role = 'manager' WHERE username = '&lt;username&gt;';</font>",
        code_style
    ))
    elements.append(Paragraph(
        "Replace <b>&lt;username&gt;</b> with the actual username (e.g., 'john.doe').",
        note_style
    ))
    elements.append(Spacer(1, 0.1*inch))

    elements.append(Paragraph("<b>Step 4:</b> Verify the change", subheading_style))
    elements.append(Paragraph(
        "<font face='Courier' size='8'>SELECT username, name, role FROM users WHERE username = '&lt;username&gt;';</font>",
        code_style
    ))
    elements.append(Paragraph(
        "Confirm that the role column now shows 'manager'.",
        normal_style
    ))
    elements.append(Spacer(1, 0.1*inch))

    elements.append(Paragraph("<b>Step 5:</b> Exit PostgreSQL", subheading_style))
    elements.append(Paragraph(
        "<font face='Courier' size='8'>\\q</font>",
        code_style
    ))
    elements.append(Spacer(1, 0.3*inch))

    # ===== VERIFICATION =====
    elements.append(Paragraph("Verifying the Promotion", heading_style))
    elements.append(Paragraph(
        "After promoting a user to manager, verify the changes:",
        normal_style
    ))
    elements.append(Spacer(1, 0.1*inch))

    verify_steps = [
        ['1', 'Ask the user to log out and log back in'],
        ['2', 'User should now see "Manager Dashboard" in the navigation menu'],
        ['3', 'User can access /manager_dashboard route'],
        ['4', 'User can view all team sessions'],
        ['5', 'User can export reports in CSV, Excel, and PDF formats'],
    ]

    verify_table = Table(verify_steps, colWidths=[0.4*inch, 5*inch])
    verify_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#3498db')),
        ('TEXTCOLOR', (0, 0), (0, -1), colors.whitesmoke),
        ('ALIGN', (0, 0), (0, -1), 'CENTER'),
        ('ALIGN', (1, 0), (1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BACKGROUND', (1, 0), (1, -1), colors.HexColor('#ecf0f1')),
        ('GRID', (0, 0), (-1, -1), 1, colors.white),
        ('ROWBACKGROUNDS', (1, 0), (1, -1), [colors.HexColor('#ecf0f1'), colors.HexColor('#d5dbdb')]),
        ('LEFTPADDING', (1, 0), (1, -1), 10),
        ('TOPPADDING', (0, 0), (-1, -1), 8),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
    ]))
    elements.append(verify_table)
    elements.append(Spacer(1, 0.3*inch))

    # ===== TROUBLESHOOTING =====
    elements.append(Paragraph("Troubleshooting", heading_style))

    trouble_data = [
        ['Issue', 'Solution'],
        ['Cannot find PostgreSQL pod',
         'Run: oc get pods -n session-tracker-prod\nLook for pod name starting with "postgresql-"'],
        ['Permission denied error',
         'Ensure you have proper OpenShift permissions\nContact your cluster administrator'],
        ['User still sees regular dashboard',
         'Ask user to clear browser cache and re-login\nVerify role change in database'],
        ['Script not found in pod',
         'Verify the file was copied successfully\nCheck file path: /tmp/admin_promote_manager.py'],
        ['Database connection error',
         'Verify PostgreSQL pod is running\nCheck DATABASE_PASSWORD is correct'],
    ]

    trouble_table = Table(trouble_data, colWidths=[2*inch, 3.5*inch])
    trouble_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#e74c3c')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 11),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#ecf0f1')),
        ('GRID', (0, 0), (-1, -1), 1, colors.white),
        ('FONTSIZE', (0, 1), (-1, -1), 9),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.HexColor('#ecf0f1'), colors.HexColor('#d5dbdb')]),
        ('LEFTPADDING', (0, 0), (-1, -1), 8),
        ('RIGHTPADDING', (0, 0), (-1, -1), 8),
        ('TOPPADDING', (0, 1), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 1), (-1, -1), 10),
    ]))
    elements.append(trouble_table)
    elements.append(Spacer(1, 0.3*inch))

    # ===== QUICK REFERENCE =====
    elements.append(Paragraph("Quick Reference - One-Liner Commands", heading_style))

    elements.append(Paragraph("<b>Get PostgreSQL password from secret:</b>", subheading_style))
    elements.append(Paragraph(
        "<font face='Courier' size='8'>oc get secret postgresql-secret -n session-tracker-prod \\<br/>"
        "  -o jsonpath='{.data.database-password}' | base64 -d</font>",
        code_style
    ))
    elements.append(Spacer(1, 0.1*inch))

    elements.append(Paragraph("<b>List all managers:</b>", subheading_style))
    elements.append(Paragraph(
        "<font face='Courier' size='8'>oc exec -it $(oc get pod -l app=postgresql -n session-tracker-prod \\<br/>"
        "  -o jsonpath='{.items[0].metadata.name}') -n session-tracker-prod -- \\<br/>"
        "  psql -U sessiontracker sessions -c \"SELECT username, name FROM users WHERE role='manager';\"</font>",
        code_style
    ))
    elements.append(Spacer(1, 0.1*inch))

    elements.append(Paragraph("<b>Demote manager back to user:</b>", subheading_style))
    elements.append(Paragraph(
        "<font face='Courier' size='8'>UPDATE users SET role = 'user' WHERE username = '&lt;username&gt;';</font>",
        code_style
    ))
    elements.append(Spacer(1, 0.5*inch))

    # Footer
    elements.append(Paragraph(
        "For additional support, contact your system administrator or refer to the complete Session Tracker User Guide.",
        ParagraphStyle('Footer', parent=normal_style, alignment=TA_CENTER, fontSize=9, textColor=colors.HexColor('#95a5a6'))
    ))

    # Build PDF
    doc.build(elements)
    print(f"✅ Manager promotion guide created: {filename}")
    return filename

if __name__ == "__main__":
    create_manager_guide()
