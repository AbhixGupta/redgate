#!/usr/bin/env python3
"""
Session Tracker - User Guide PDF Generator
Creates a comprehensive guide for users and administrators
"""

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter, A4
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_JUSTIFY
from reportlab.pdfgen import canvas
from datetime import datetime

def create_user_guide():
    # Create PDF
    filename = "/tmp/Session_Tracker_User_Guide.pdf"
    doc = SimpleDocTemplate(filename, pagesize=letter,
                          rightMargin=72, leftMargin=72,
                          topMargin=72, bottomMargin=18)

    # Container for elements
    elements = []

    # Styles
    styles = getSampleStyleSheet()

    # Custom styles
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#2c3e50'),
        spaceAfter=30,
        alignment=TA_CENTER,
        fontName='Helvetica-Bold'
    )

    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading2'],
        fontSize=16,
        textColor=colors.HexColor('#34495e'),
        spaceAfter=12,
        spaceBefore=12,
        fontName='Helvetica-Bold'
    )

    subheading_style = ParagraphStyle(
        'CustomSubHeading',
        parent=styles['Heading3'],
        fontSize=14,
        textColor=colors.HexColor('#7f8c8d'),
        spaceAfter=10,
        spaceBefore=10,
        fontName='Helvetica-Bold'
    )

    normal_style = ParagraphStyle(
        'CustomNormal',
        parent=styles['Normal'],
        fontSize=11,
        textColor=colors.HexColor('#2c3e50'),
        spaceAfter=8,
        alignment=TA_JUSTIFY
    )

    code_style = ParagraphStyle(
        'Code',
        parent=styles['Code'],
        fontSize=10,
        textColor=colors.HexColor('#c0392b'),
        fontName='Courier',
        backColor=colors.HexColor('#ecf0f1'),
        leftIndent=20,
        spaceAfter=10
    )

    # Title
    elements.append(Paragraph("Session Tracker", title_style))
    elements.append(Paragraph("User & Administrator Guide", heading_style))
    elements.append(Spacer(1, 0.2*inch))

    # Document info
    info_text = f"Version 1.0 | Generated on {datetime.now().strftime('%B %d, %Y')}"
    elements.append(Paragraph(info_text, ParagraphStyle('Center', parent=normal_style, alignment=TA_CENTER)))
    elements.append(Spacer(1, 0.5*inch))

    # ===== SECTION 1: GETTING STARTED =====
    elements.append(Paragraph("1. Getting Started", heading_style))
    elements.append(Paragraph(
        "Session Tracker is a web-based application for managing customer support sessions. "
        "It allows users to track their active sessions, manage call summaries, and provides "
        "managers with comprehensive dashboards for team oversight.",
        normal_style
    ))
    elements.append(Spacer(1, 0.2*inch))

    # Application URL
    elements.append(Paragraph("1.1 Accessing the Application", subheading_style))
    elements.append(Paragraph(
        "<b>Production URL:</b><br/>"
        "<font face='Courier'>https://session-tracker-session-tracker-prod.apps.abhiodf.india.aws.cee.support</font>",
        normal_style
    ))
    elements.append(Spacer(1, 0.2*inch))

    # ===== SECTION 2: USER REGISTRATION =====
    elements.append(Paragraph("2. User Registration & Login", heading_style))

    elements.append(Paragraph("2.1 Registering a New User", subheading_style))
    elements.append(Paragraph(
        "1. Navigate to the application URL<br/>"
        "2. Click on the <b>Register</b> link<br/>"
        "3. Fill in the registration form with the following details:",
        normal_style
    ))

    # Registration form fields table
    reg_data = [
        ['Field', 'Description', 'Required'],
        ['Username', 'Unique username for login', 'Yes'],
        ['Full Name', 'Your full name', 'Yes'],
        ['Email', 'Your email address', 'Yes'],
        ['Team', 'Your team name (e.g., Support Team A)', 'Optional'],
        ['Password', 'Secure password', 'Yes'],
        ['Confirm Password', 'Re-enter password', 'Yes'],
    ]

    reg_table = Table(reg_data, colWidths=[1.5*inch, 3*inch, 1*inch])
    reg_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#3498db')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 11),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#ecf0f1')),
        ('GRID', (0, 0), (-1, -1), 1, colors.white),
        ('FONTSIZE', (0, 1), (-1, -1), 10),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.HexColor('#ecf0f1'), colors.HexColor('#bdc3c7')]),
    ]))
    elements.append(reg_table)
    elements.append(Spacer(1, 0.2*inch))

    elements.append(Paragraph("2.2 Logging In", subheading_style))
    elements.append(Paragraph(
        "1. Navigate to the application URL<br/>"
        "2. Enter your <b>Username</b> and <b>Password</b><br/>"
        "3. Click <b>Login</b>",
        normal_style
    ))
    elements.append(Spacer(1, 0.2*inch))

    # ===== SECTION 3: USER ROLES =====
    elements.append(Paragraph("3. User Roles", heading_style))

    roles_data = [
        ['Role', 'Permissions', 'Access'],
        ['User (Default)',
         '• Start/end sessions\n• Edit own call summaries\n• View own sessions\n• Change severity levels\n• Toggle priority',
         'User dashboard\nAll Sessions page'],
        ['Manager',
         '• All user permissions\n• View all team sessions\n• Add manager comments\n• Access analytics\n• Export reports',
         'Manager dashboard\nAll dashboards and reports'],
    ]

    roles_table = Table(roles_data, colWidths=[1.2*inch, 3*inch, 2.3*inch])
    roles_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#2ecc71')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 11),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#ecf0f1')),
        ('GRID', (0, 0), (-1, -1), 1, colors.white),
        ('FONTSIZE', (0, 1), (-1, -1), 10),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.HexColor('#ecf0f1'), colors.HexColor('#d5dbdb')]),
    ]))
    elements.append(roles_table)
    elements.append(Spacer(1, 0.3*inch))

    # ===== PAGE BREAK =====
    elements.append(PageBreak())

    # ===== SECTION 4: PROMOTING USERS TO MANAGER =====
    elements.append(Paragraph("4. Promoting Users to Manager", heading_style))

    elements.append(Paragraph("4.1 Using the Admin Script (Recommended)", subheading_style))
    elements.append(Paragraph(
        "The easiest way to promote a user to manager role is using the admin script:",
        normal_style
    ))

    elements.append(Paragraph("Step 1: Access the PostgreSQL pod", code_style))
    elements.append(Paragraph(
        "<font face='Courier' size='9'>oc get pods -n session-tracker-prod -l app=postgresql</font>",
        code_style
    ))

    elements.append(Paragraph("Step 2: Copy the admin script to the pod", code_style))
    elements.append(Paragraph(
        "<font face='Courier' size='9'>oc cp admin_promote_manager.py session-tracker-prod/&lt;postgresql-pod-name&gt;:/tmp/</font>",
        code_style
    ))

    elements.append(Paragraph("Step 3: Execute the script", code_style))
    elements.append(Paragraph(
        "<font face='Courier' size='9'>oc exec -it &lt;postgresql-pod-name&gt; -n session-tracker-prod -- bash -c \"<br/>"
        "export DATABASE_TYPE=postgresql DATABASE_HOST=localhost \\<br/>"
        "DATABASE_NAME=sessions DATABASE_USER=sessiontracker \\<br/>"
        "DATABASE_PASSWORD=&lt;your-password&gt; &amp;&amp; \\<br/>"
        "python3 /tmp/admin_promote_manager.py\"</font>",
        code_style
    ))
    elements.append(Spacer(1, 0.1*inch))

    elements.append(Paragraph("4.2 Using Direct Database Access", subheading_style))
    elements.append(Paragraph("Step 1: Connect to PostgreSQL", code_style))
    elements.append(Paragraph(
        "<font face='Courier' size='9'>oc exec -it &lt;postgresql-pod-name&gt; -n session-tracker-prod -- psql -U sessiontracker sessions</font>",
        code_style
    ))

    elements.append(Paragraph("Step 2: List all users", code_style))
    elements.append(Paragraph(
        "<font face='Courier' size='9'>SELECT id, username, name, role FROM users;</font>",
        code_style
    ))

    elements.append(Paragraph("Step 3: Promote user to manager", code_style))
    elements.append(Paragraph(
        "<font face='Courier' size='9'>UPDATE users SET role = 'manager' WHERE username = '&lt;username&gt;';</font>",
        code_style
    ))

    elements.append(Paragraph("Step 4: Verify the change", code_style))
    elements.append(Paragraph(
        "<font face='Courier' size='9'>SELECT username, name, role FROM users WHERE username = '&lt;username&gt;';</font>",
        code_style
    ))
    elements.append(Spacer(1, 0.2*inch))

    # ===== SECTION 5: COMMON OPERATIONS =====
    elements.append(Paragraph("5. Common Operations", heading_style))

    elements.append(Paragraph("5.1 Starting a Session", subheading_style))
    elements.append(Paragraph(
        "1. Log in to your dashboard<br/>"
        "2. Fill in the session form:<br/>"
        "   • Case Number (required)<br/>"
        "   • Account Name (required)<br/>"
        "   • Severity Level (FTS, Sev 1-4)<br/>"
        "   • Call Summary (optional)<br/>"
        "3. Click <b>Start Session</b>",
        normal_style
    ))
    elements.append(Spacer(1, 0.1*inch))

    elements.append(Paragraph("5.2 Ending a Session", subheading_style))
    elements.append(Paragraph(
        "1. Click the <b>End Session</b> button in your active session card<br/>"
        "2. The session will automatically calculate duration and move to completed sessions",
        normal_style
    ))
    elements.append(Spacer(1, 0.1*inch))

    elements.append(Paragraph("5.3 Editing Call Summary", subheading_style))
    elements.append(Paragraph(
        "• <b>During active session:</b> Use the 'Call Notes' text area and click 'Update Notes'<br/>"
        "• <b>After session ends:</b> Click the pencil (✏️) button in the Actions column",
        normal_style
    ))
    elements.append(Spacer(1, 0.1*inch))

    elements.append(Paragraph("5.4 Changing Severity", subheading_style))
    elements.append(Paragraph(
        "Click directly on the severity badge (FTS, Sev 1-4) to open the severity editor modal",
        normal_style
    ))
    elements.append(Spacer(1, 0.1*inch))

    elements.append(Paragraph("5.5 Priority Escalation", subheading_style))
    elements.append(Paragraph(
        "Click the priority button to toggle between 'Normal' and 'Escalated' status",
        normal_style
    ))
    elements.append(Spacer(1, 0.2*inch))

    # ===== PAGE BREAK =====
    elements.append(PageBreak())

    # ===== SECTION 6: SEVERITY LEVELS =====
    elements.append(Paragraph("6. Severity Levels", heading_style))

    severity_data = [
        ['Level', 'Icon', 'Description', 'Color'],
        ['FTS', '🔥', 'First Time Setup - Highest priority', 'Red'],
        ['Sev 1', '🔴', 'Critical - System down, major impact', 'Red'],
        ['Sev 2', '🟠', 'High - Significant functionality impaired', 'Orange'],
        ['Sev 3', '🟡', 'Medium - Minor functionality affected', 'Yellow'],
        ['Sev 4', '🟢', 'Low - General questions, minor issues', 'Green'],
    ]

    severity_table = Table(severity_data, colWidths=[0.8*inch, 0.6*inch, 3.2*inch, 1*inch])
    severity_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#e74c3c')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 11),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#ecf0f1')),
        ('GRID', (0, 0), (-1, -1), 1, colors.white),
        ('FONTSIZE', (0, 1), (-1, -1), 10),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.HexColor('#ecf0f1'), colors.HexColor('#d5dbdb')]),
    ]))
    elements.append(severity_table)
    elements.append(Spacer(1, 0.3*inch))

    # ===== SECTION 7: MANAGER FEATURES =====
    elements.append(Paragraph("7. Manager Features", heading_style))

    elements.append(Paragraph("7.1 Manager Dashboard", subheading_style))
    elements.append(Paragraph(
        "Managers have access to a comprehensive dashboard showing:<br/>"
        "• Team statistics and KPIs<br/>"
        "• Active sessions across all team members<br/>"
        "• Escalated cases requiring attention<br/>"
        "• Performance analytics<br/>"
        "• Top performers",
        normal_style
    ))
    elements.append(Spacer(1, 0.1*inch))

    elements.append(Paragraph("7.2 Exporting Reports", subheading_style))
    elements.append(Paragraph(
        "Managers can export session data in multiple formats:<br/>"
        "• <b>CSV Export:</b> Click 'Export CSV' button<br/>"
        "• <b>Excel Export:</b> Click 'Export Excel' button<br/>"
        "• <b>PDF Report:</b> Click 'Export PDF' button",
        normal_style
    ))
    elements.append(Spacer(1, 0.1*inch))

    elements.append(Paragraph("7.3 Adding Manager Comments", subheading_style))
    elements.append(Paragraph(
        "Managers can add comments to any session for internal tracking and quality review",
        normal_style
    ))
    elements.append(Spacer(1, 0.3*inch))

    # ===== SECTION 8: DATABASE MANAGEMENT =====
    elements.append(Paragraph("8. Database Management", heading_style))

    elements.append(Paragraph("8.1 Cleaning Database", subheading_style))
    elements.append(Paragraph(
        "To reset the database and start fresh:",
        normal_style
    ))

    elements.append(Paragraph("Step 1: Get PostgreSQL pod name", code_style))
    elements.append(Paragraph(
        "<font face='Courier' size='9'>PG_POD=$(oc get pod -l app=postgresql -n session-tracker-prod -o jsonpath='{.items[0].metadata.name}')</font>",
        code_style
    ))

    elements.append(Paragraph("Step 2: Copy clean script to pod", code_style))
    elements.append(Paragraph(
        "<font face='Courier' size='9'>oc cp clean_database.py session-tracker-prod/$PG_POD:/tmp/</font>",
        code_style
    ))

    elements.append(Paragraph("Step 3: Execute clean script", code_style))
    elements.append(Paragraph(
        "<font face='Courier' size='9'>oc exec -it $PG_POD -n session-tracker-prod -- bash -c \"<br/>"
        "export DATABASE_TYPE=postgresql DATABASE_HOST=localhost \\<br/>"
        "DATABASE_NAME=sessions DATABASE_USER=sessiontracker \\<br/>"
        "DATABASE_PASSWORD=&lt;your-password&gt; &amp;&amp; \\<br/>"
        "python3 /tmp/clean_database.py\"</font>",
        code_style
    ))
    elements.append(Spacer(1, 0.2*inch))

    elements.append(Paragraph("8.2 Database Backup", subheading_style))
    elements.append(Paragraph(
        "<font face='Courier' size='9'>oc exec -it $PG_POD -n session-tracker-prod -- bash -c \"pg_dump -U sessiontracker sessions\" > backup.sql</font>",
        code_style
    ))
    elements.append(Spacer(1, 0.1*inch))

    elements.append(Paragraph("8.3 Database Restore", subheading_style))
    elements.append(Paragraph(
        "<font face='Courier' size='9'>cat backup.sql | oc exec -i $PG_POD -n session-tracker-prod -- bash -c \"psql -U sessiontracker sessions\"</font>",
        code_style
    ))
    elements.append(Spacer(1, 0.3*inch))

    # ===== PAGE BREAK =====
    elements.append(PageBreak())

    # ===== SECTION 9: DEPLOYMENT COMMANDS =====
    elements.append(Paragraph("9. Deployment Commands", heading_style))

    elements.append(Paragraph("9.1 Fresh Deployment", subheading_style))
    elements.append(Paragraph(
        "<font face='Courier' size='9'>cd /path/to/redgate<br/>"
        "./openshift/complete-deploy.sh</font>",
        code_style
    ))
    elements.append(Spacer(1, 0.1*inch))

    elements.append(Paragraph("9.2 Update Existing Deployment", subheading_style))
    elements.append(Paragraph(
        "<font face='Courier' size='9'>cd /path/to/redgate<br/>"
        "./openshift/cleanup-and-deploy.sh</font>",
        code_style
    ))
    elements.append(Spacer(1, 0.1*inch))

    elements.append(Paragraph("9.3 Complete Cleanup", subheading_style))
    elements.append(Paragraph(
        "<font face='Courier' size='9'>cd /path/to/redgate<br/>"
        "./openshift/cleanup.sh</font>",
        code_style
    ))
    elements.append(Spacer(1, 0.1*inch))

    elements.append(Paragraph("9.4 Rebuild Application", subheading_style))
    elements.append(Paragraph(
        "<font face='Courier' size='9'>oc start-build session-tracker --from-dir=. -n session-tracker-prod --follow</font>",
        code_style
    ))
    elements.append(Spacer(1, 0.1*inch))

    elements.append(Paragraph("9.5 Restart Deployment", subheading_style))
    elements.append(Paragraph(
        "<font face='Courier' size='9'>oc rollout restart deployment/session-tracker -n session-tracker-prod</font>",
        code_style
    ))
    elements.append(Spacer(1, 0.3*inch))

    # ===== SECTION 10: TROUBLESHOOTING =====
    elements.append(Paragraph("10. Troubleshooting", heading_style))

    elements.append(Paragraph("10.1 Check Pod Status", subheading_style))
    elements.append(Paragraph(
        "<font face='Courier' size='9'>oc get pods -n session-tracker-prod</font>",
        code_style
    ))

    elements.append(Paragraph("10.2 View Application Logs", subheading_style))
    elements.append(Paragraph(
        "<font face='Courier' size='9'>oc logs -f -l app=session-tracker -n session-tracker-prod</font>",
        code_style
    ))

    elements.append(Paragraph("10.3 View PostgreSQL Logs", subheading_style))
    elements.append(Paragraph(
        "<font face='Courier' size='9'>oc logs -f -l app=postgresql -n session-tracker-prod</font>",
        code_style
    ))

    elements.append(Paragraph("10.4 Access Application Shell", subheading_style))
    elements.append(Paragraph(
        "<font face='Courier' size='9'>oc exec -it &lt;session-tracker-pod&gt; -n session-tracker-prod -- /bin/bash</font>",
        code_style
    ))

    elements.append(Paragraph("10.5 Check Build Status", subheading_style))
    elements.append(Paragraph(
        "<font face='Courier' size='9'>oc get builds -n session-tracker-prod<br/>"
        "oc logs -f bc/session-tracker -n session-tracker-prod</font>",
        code_style
    ))
    elements.append(Spacer(1, 0.3*inch))

    # ===== SECTION 11: TIPS & BEST PRACTICES =====
    elements.append(Paragraph("11. Tips & Best Practices", heading_style))

    tips_data = [
        ['1', 'Always add call summaries during active sessions for better tracking'],
        ['2', 'Use appropriate severity levels to prioritize work effectively'],
        ['3', 'Escalate cases that require immediate manager attention'],
        ['4', 'Regularly export reports for historical analysis'],
        ['5', 'Keep session durations accurate by ending sessions promptly'],
        ['6', 'Use consistent naming for teams to improve reporting'],
        ['7', 'Backup database before performing cleanup operations'],
        ['8', 'Monitor pod logs when troubleshooting issues'],
    ]

    tips_table = Table(tips_data, colWidths=[0.4*inch, 5.6*inch])
    tips_table.setStyle(TableStyle([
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
        ('RIGHTPADDING', (1, 0), (1, -1), 10),
        ('TOPPADDING', (0, 0), (-1, -1), 8),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
    ]))
    elements.append(tips_table)
    elements.append(Spacer(1, 0.5*inch))

    # Footer
    elements.append(Paragraph(
        "For additional support or questions, contact your system administrator.",
        ParagraphStyle('Footer', parent=normal_style, alignment=TA_CENTER, fontSize=10, textColor=colors.HexColor('#95a5a6'))
    ))

    # Build PDF
    doc.build(elements)
    print(f"✅ User guide created: {filename}")
    return filename

if __name__ == "__main__":
    create_user_guide()
