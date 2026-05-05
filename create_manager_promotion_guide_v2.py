#!/usr/bin/env python3
"""
Session Tracker - Manager Promotion Guide v2
Fixed formatting with better command display
"""

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, PageBreak, Preformatted
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from datetime import datetime

def create_manager_guide():
    # Create PDF
    filename = "/tmp/Promote_User_to_Manager_Guide.pdf"
    doc = SimpleDocTemplate(filename, pagesize=letter,
                          rightMargin=50, leftMargin=50,
                          topMargin=60, bottomMargin=50)

    # Container for elements
    elements = []

    # Styles
    styles = getSampleStyleSheet()

    # Custom styles
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=20,
        textColor=colors.HexColor('#2c3e50'),
        spaceAfter=15,
        alignment=TA_CENTER,
        fontName='Helvetica-Bold'
    )

    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading2'],
        fontSize=14,
        textColor=colors.HexColor('#34495e'),
        spaceAfter=8,
        spaceBefore=12,
        fontName='Helvetica-Bold'
    )

    subheading_style = ParagraphStyle(
        'CustomSubHeading',
        parent=styles['Heading3'],
        fontSize=12,
        textColor=colors.HexColor('#7f8c8d'),
        spaceAfter=6,
        spaceBefore=8,
        fontName='Helvetica-Bold'
    )

    normal_style = ParagraphStyle(
        'CustomNormal',
        parent=styles['Normal'],
        fontSize=10,
        textColor=colors.HexColor('#2c3e50'),
        spaceAfter=6,
        leading=13
    )

    code_style = ParagraphStyle(
        'Code',
        parent=styles['Code'],
        fontSize=7.5,
        textColor=colors.HexColor('#1a1a1a'),
        fontName='Courier',
        backColor=colors.HexColor('#f8f9fa'),
        leftIndent=10,
        rightIndent=10,
        spaceAfter=8,
        spaceBefore=4,
        borderWidth=1,
        borderColor=colors.HexColor('#dee2e6'),
        borderPadding=8,
        leading=10
    )

    note_style = ParagraphStyle(
        'Note',
        parent=normal_style,
        fontSize=9,
        textColor=colors.HexColor('#856404'),
        backColor=colors.HexColor('#fff3cd'),
        borderWidth=1,
        borderColor=colors.HexColor('#ffc107'),
        borderPadding=8,
        leftIndent=8,
        rightIndent=8
    )

    # Title
    elements.append(Paragraph("Session Tracker", title_style))
    elements.append(Paragraph("Promoting Users to Manager", heading_style))
    elements.append(Spacer(1, 0.15*inch))

    # Document info
    info_text = f"Quick Reference Guide | {datetime.now().strftime('%B %d, %Y')}"
    elements.append(Paragraph(info_text, ParagraphStyle('Center', parent=normal_style, alignment=TA_CENTER, fontSize=9)))
    elements.append(Spacer(1, 0.3*inch))

    # ===== INTRODUCTION =====
    elements.append(Paragraph("Overview", heading_style))
    elements.append(Paragraph(
        "This guide provides step-by-step instructions for promoting users to the manager role. "
        "Managers have additional privileges including team dashboards, analytics, and report exports.",
        normal_style
    ))
    elements.append(Spacer(1, 0.15*inch))

    # Role comparison table
    elements.append(Paragraph("Role Permissions", subheading_style))

    roles_data = [
        ['Feature', 'User', 'Manager'],
        ['Start/End Sessions', '✓', '✓'],
        ['Edit Call Summaries', '✓', '✓'],
        ['Change Severity & Priority', '✓', '✓'],
        ['View Team Sessions', '✗', '✓'],
        ['Manager Dashboard & Analytics', '✗', '✓'],
        ['Export Reports (CSV/Excel/PDF)', '✗', '✓'],
    ]

    roles_table = Table(roles_data, colWidths=[3*inch, 1*inch, 1*inch])
    roles_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#2ecc71')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (0, -1), 'LEFT'),
        ('ALIGN', (1, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 10),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 10),
        ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#ecf0f1')),
        ('GRID', (0, 0), (-1, -1), 1, colors.white),
        ('FONTSIZE', (0, 1), (-1, -1), 9),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.HexColor('#ecf0f1'), colors.HexColor('#d5dbdb')]),
        ('TOPPADDING', (0, 1), (-1, -1), 6),
        ('BOTTOMPADDING', (0, 1), (-1, -1), 6),
    ]))
    elements.append(roles_table)
    elements.append(Spacer(1, 0.25*inch))

    # ===== CHECKING USER COUNTS =====
    elements.append(Paragraph("Checking Current User Counts", heading_style))
    elements.append(Paragraph(
        "Before making changes, check how many users are in each role:",
        normal_style
    ))
    elements.append(Spacer(1, 0.05*inch))

    elements.append(Paragraph("Get PostgreSQL pod name:", subheading_style))
    cmd1 = """oc get pods -n session-tracker-prod -l app=postgresql"""
    elements.append(Preformatted(cmd1, code_style))

    elements.append(Paragraph("Connect to database and check user counts:", subheading_style))
    cmd2 = """oc exec -it <postgresql-pod-name> -n session-tracker-prod -- \\
  psql -U sessiontracker sessions"""
    elements.append(Preformatted(cmd2, code_style))

    elements.append(Paragraph("Run this SQL query to see user counts by role:", subheading_style))
    cmd3 = """SELECT role, COUNT(*) as count FROM users GROUP BY role;"""
    elements.append(Preformatted(cmd3, code_style))

    elements.append(Paragraph(
        "⚠️ Replace <b>&lt;postgresql-pod-name&gt;</b> with actual pod name from first command.",
        note_style
    ))
    elements.append(Spacer(1, 0.05*inch))

    elements.append(Paragraph("Example output:", subheading_style))
    example_output = """   role    | count
-----------+-------
 user      |    15
 manager   |     3
(2 rows)"""
    elements.append(Preformatted(example_output, code_style))
    elements.append(Spacer(1, 0.05*inch))

    elements.append(Paragraph("One-liner command (without entering psql):", subheading_style))
    cmd4 = """oc exec -it $(oc get pod -l app=postgresql \\
  -n session-tracker-prod \\
  -o jsonpath='{.items[0].metadata.name}') \\
  -n session-tracker-prod -- \\
  psql -U sessiontracker sessions \\
  -c "SELECT role, COUNT(*) FROM users GROUP BY role;" """
    elements.append(Preformatted(cmd4, code_style))
    elements.append(Spacer(1, 0.2*inch))

    # ===== LIST ALL USERS =====
    elements.append(Paragraph("Listing All Users", heading_style))
    elements.append(Paragraph(
        "View all users with their current roles:",
        normal_style
    ))
    elements.append(Spacer(1, 0.05*inch))

    elements.append(Paragraph("Connect to PostgreSQL (if not already connected):", subheading_style))
    cmd5 = """oc exec -it <postgresql-pod-name> -n session-tracker-prod -- \\
  psql -U sessiontracker sessions"""
    elements.append(Preformatted(cmd5, code_style))

    elements.append(Paragraph("List all users:", subheading_style))
    cmd6 = """SELECT id, username, name, email, role FROM users
ORDER BY role, username;"""
    elements.append(Preformatted(cmd6, code_style))

    elements.append(Paragraph("List only managers:", subheading_style))
    cmd7 = """SELECT username, name, email FROM users
WHERE role = 'manager'
ORDER BY username;"""
    elements.append(Preformatted(cmd7, code_style))

    elements.append(Paragraph("List only regular users:", subheading_style))
    cmd8 = """SELECT username, name, email FROM users
WHERE role = 'user'
ORDER BY username;"""
    elements.append(Preformatted(cmd8, code_style))
    elements.append(Spacer(1, 0.2*inch))

    # PAGE BREAK
    elements.append(PageBreak())

    # ===== METHOD 1: ADMIN SCRIPT =====
    elements.append(Paragraph("Method 1: Using Admin Script (Recommended)", heading_style))
    elements.append(Paragraph(
        "The admin script provides an interactive menu and is the safest method.",
        normal_style
    ))
    elements.append(Spacer(1, 0.1*inch))

    elements.append(Paragraph("STEP 1: Get PostgreSQL pod name", subheading_style))
    cmd9 = """oc get pods -n session-tracker-prod -l app=postgresql"""
    elements.append(Preformatted(cmd9, code_style))
    elements.append(Paragraph("Note the pod name (e.g., postgresql-64844cb55b-4j2hp)", normal_style))
    elements.append(Spacer(1, 0.08*inch))

    elements.append(Paragraph("STEP 2: Copy admin script to pod", subheading_style))
    cmd10 = """oc cp admin_promote_manager.py \\
  session-tracker-prod/<postgresql-pod-name>:/tmp/"""
    elements.append(Preformatted(cmd10, code_style))
    elements.append(Spacer(1, 0.08*inch))

    elements.append(Paragraph("STEP 3: Get database password from secret", subheading_style))
    cmd11 = """oc get secret postgresql-secret -n session-tracker-prod \\
  -o jsonpath='{.data.database-password}' | base64 -d"""
    elements.append(Preformatted(cmd11, code_style))
    elements.append(Paragraph("Copy this password for the next step.", normal_style))
    elements.append(Spacer(1, 0.08*inch))

    elements.append(Paragraph("STEP 4: Run the admin script", subheading_style))
    cmd12 = """oc exec -it <postgresql-pod-name> -n session-tracker-prod \\
  -- bash -c "
export DATABASE_TYPE=postgresql
export DATABASE_HOST=localhost
export DATABASE_NAME=sessions
export DATABASE_USER=sessiontracker
export DATABASE_PASSWORD=<your-password-from-step-3>
python3 /tmp/admin_promote_manager.py" """
    elements.append(Preformatted(cmd12, code_style))
    elements.append(Spacer(1, 0.05*inch))

    elements.append(Paragraph("STEP 5: Follow the interactive prompts", subheading_style))
    elements.append(Paragraph(
        "The script will show all users, ask for the username to promote, "
        "confirm the action, and update the database.",
        normal_style
    ))
    elements.append(Spacer(1, 0.2*inch))

    # ===== METHOD 2: DIRECT SQL =====
    elements.append(Paragraph("Method 2: Using Direct SQL (Advanced)", heading_style))
    elements.append(Paragraph(
        "For users comfortable with SQL and PostgreSQL commands.",
        normal_style
    ))
    elements.append(Spacer(1, 0.1*inch))

    elements.append(Paragraph("STEP 1: Connect to PostgreSQL", subheading_style))
    cmd13 = """oc exec -it <postgresql-pod-name> -n session-tracker-prod -- \\
  psql -U sessiontracker sessions"""
    elements.append(Preformatted(cmd13, code_style))
    elements.append(Paragraph("You will see prompt: <b>sessions=#</b>", normal_style))
    elements.append(Spacer(1, 0.08*inch))

    elements.append(Paragraph("STEP 2: View all users", subheading_style))
    cmd14 = """SELECT id, username, name, role FROM users;"""
    elements.append(Preformatted(cmd14, code_style))
    elements.append(Spacer(1, 0.08*inch))

    elements.append(Paragraph("STEP 3: Promote user to manager", subheading_style))
    cmd15 = """UPDATE users SET role = 'manager'
WHERE username = 'john.doe';"""
    elements.append(Preformatted(cmd15, code_style))
    elements.append(Paragraph(
        "⚠️ Replace <b>'john.doe'</b> with the actual username. Keep the single quotes!",
        note_style
    ))
    elements.append(Spacer(1, 0.08*inch))

    elements.append(Paragraph("STEP 4: Verify the change", subheading_style))
    cmd16 = """SELECT username, name, role FROM users
WHERE username = 'john.doe';"""
    elements.append(Preformatted(cmd16, code_style))
    elements.append(Paragraph("Confirm the role column shows 'manager'", normal_style))
    elements.append(Spacer(1, 0.08*inch))

    elements.append(Paragraph("STEP 5: Exit PostgreSQL", subheading_style))
    cmd17 = """\\q"""
    elements.append(Preformatted(cmd17, code_style))
    elements.append(Spacer(1, 0.2*inch))

    # PAGE BREAK
    elements.append(PageBreak())

    # ===== COMPLETE EXAMPLE =====
    elements.append(Paragraph("Complete Example: Promoting User 'alice'", heading_style))
    elements.append(Paragraph("Here's a full example from start to finish:", normal_style))
    elements.append(Spacer(1, 0.1*inch))

    example_steps = [
        ("Step 1", "Get pod name", "oc get pods -n session-tracker-prod -l app=postgresql"),
        ("Step 2", "Connect to database", "oc exec -it postgresql-64844cb55b-4j2hp \\\\  -n session-tracker-prod -- psql -U sessiontracker sessions"),
        ("Step 3", "Check current role", "SELECT username, role FROM users WHERE username = 'alice';"),
        ("Step 4", "Promote to manager", "UPDATE users SET role = 'manager' WHERE username = 'alice';"),
        ("Step 5", "Verify change", "SELECT username, role FROM users WHERE username = 'alice';"),
        ("Step 6", "Check counts", "SELECT role, COUNT(*) FROM users GROUP BY role;"),
        ("Step 7", "Exit", "\\\\q"),
    ]

    for step_num, step_desc, step_cmd in example_steps:
        elements.append(Paragraph(f"<b>{step_num}:</b> {step_desc}", subheading_style))
        elements.append(Preformatted(step_cmd, code_style))
        elements.append(Spacer(1, 0.05*inch))

    elements.append(Spacer(1, 0.15*inch))

    # ===== VERIFICATION =====
    elements.append(Paragraph("Verifying the Promotion", heading_style))

    verify_steps = [
        ['Step', 'Action'],
        ['1', 'Ask user to log out and log back in'],
        ['2', 'User should see "Manager Dashboard" in navigation'],
        ['3', 'User can access /manager_dashboard route'],
        ['4', 'User can view all team sessions'],
        ['5', 'User can export CSV, Excel, and PDF reports'],
    ]

    verify_table = Table(verify_steps, colWidths=[0.6*inch, 4.4*inch])
    verify_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#3498db')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (0, -1), 'CENTER'),
        ('ALIGN', (1, 0), (1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 10),
        ('FONTSIZE', (0, 1), (-1, -1), 9),
        ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#ecf0f1')),
        ('GRID', (0, 0), (-1, -1), 1, colors.white),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.HexColor('#ecf0f1'), colors.HexColor('#d5dbdb')]),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
    ]))
    elements.append(verify_table)
    elements.append(Spacer(1, 0.2*inch))

    # ===== DEMOTING =====
    elements.append(Paragraph("Demoting Manager Back to User", heading_style))
    elements.append(Paragraph("To remove manager privileges:", normal_style))
    elements.append(Spacer(1, 0.05*inch))

    cmd18 = """UPDATE users SET role = 'user'
WHERE username = 'john.doe';"""
    elements.append(Preformatted(cmd18, code_style))
    elements.append(Spacer(1, 0.2*inch))

    # ===== TROUBLESHOOTING =====
    elements.append(Paragraph("Troubleshooting", heading_style))

    trouble_data = [
        ['Issue', 'Solution'],
        ['Cannot find pod', 'Run: oc get pods -n session-tracker-prod\nLook for "postgresql-" prefix'],
        ['Permission denied', 'Check OpenShift permissions\nContact cluster admin'],
        ['User still sees user dashboard', 'Clear browser cache\nLog out and log back in\nVerify in database'],
        ['Password incorrect', 'Get from secret:\noc get secret postgresql-secret\n  -o jsonpath=\'{.data.database-password}\'\n  | base64 -d'],
        ['Script not found', 'Verify copy step:\noc cp admin_promote_manager.py\n  session-tracker-prod/<pod>:/tmp/'],
    ]

    trouble_table = Table(trouble_data, colWidths=[1.5*inch, 3.5*inch])
    trouble_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#e74c3c')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 10),
        ('FONTSIZE', (0, 1), (-1, -1), 8),
        ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#ecf0f1')),
        ('GRID', (0, 0), (-1, -1), 1, colors.white),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.HexColor('#ecf0f1'), colors.HexColor('#d5dbdb')]),
        ('TOPPADDING', (0, 0), (-1, -1), 8),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ('LEFTPADDING', (0, 0), (-1, -1), 6),
        ('RIGHTPADDING', (0, 0), (-1, -1), 6),
    ]))
    elements.append(trouble_table)
    elements.append(Spacer(1, 0.3*inch))

    # ===== QUICK REFERENCE =====
    elements.append(Paragraph("Quick Reference Commands", heading_style))

    quick_ref = [
        ('Check user counts', 'SELECT role, COUNT(*) FROM users GROUP BY role;'),
        ('List all users', 'SELECT username, name, role FROM users;'),
        ('List managers', "SELECT username, name FROM users WHERE role='manager';"),
        ('Promote to manager', "UPDATE users SET role = 'manager' WHERE username = 'alice';"),
        ('Demote to user', "UPDATE users SET role = 'user' WHERE username = 'bob';"),
        ('Get password', "oc get secret postgresql-secret -n session-tracker-prod\\n  -o jsonpath='{.data.database-password}' | base64 -d"),
    ]

    quick_data = [['Command', 'SQL / Bash']]
    for cmd_name, cmd_text in quick_ref:
        quick_data.append([cmd_name, cmd_text])

    quick_table = Table(quick_data, colWidths=[1.5*inch, 3.5*inch])
    quick_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#9b59b6')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTNAME', (1, 1), (1, -1), 'Courier'),
        ('FONTSIZE', (0, 0), (-1, 0), 10),
        ('FONTSIZE', (0, 1), (0, -1), 9),
        ('FONTSIZE', (1, 1), (1, -1), 7),
        ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#ecf0f1')),
        ('GRID', (0, 0), (-1, -1), 1, colors.white),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.HexColor('#ecf0f1'), colors.HexColor('#d5dbdb')]),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('LEFTPADDING', (0, 0), (-1, -1), 6),
        ('RIGHTPADDING', (0, 0), (-1, -1), 6),
    ]))
    elements.append(quick_table)
    elements.append(Spacer(1, 0.4*inch))

    # Footer
    elements.append(Paragraph(
        "Session Tracker v1.0 | For support, contact your system administrator",
        ParagraphStyle('Footer', parent=normal_style, alignment=TA_CENTER, fontSize=8, textColor=colors.HexColor('#95a5a6'))
    ))

    # Build PDF
    doc.build(elements)
    print(f"✅ Manager promotion guide created: {filename}")
    return filename

if __name__ == "__main__":
    create_manager_guide()
