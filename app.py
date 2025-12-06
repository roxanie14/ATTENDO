import os
import base64
from datetime import datetime, time
from flask import Flask, request, jsonify, send_from_directory
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_cors import CORS
from flask_bcrypt import Bcrypt
import geopy.distance
from geopy.geocoders import Nominatim
from sqlalchemy import text

# ===========================
# APP SETUP
# ===========================
app = Flask(__name__, static_url_path="/", static_folder=".")
CORS(app, resources={r"/*": {"origins": "*"}})
bcrypt = Bcrypt(app)

# ===========================
# DATABASE CONFIG
# ===========================
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///attendo_db.sqlite3"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
db = SQLAlchemy(app)
migrate = Migrate(app, db)

# ===========================
# LOCATION SETTINGS
# ===========================
CONSOLACION_COORDS = (10.3536, 123.9501)
RADIUS_KM = 5

# ===========================
# MODELS
# ===========================
class Admin(db.Model):
    __tablename__ = "admins"
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(120), nullable=False)

class Employee(db.Model):
    __tablename__ = "employees"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120))
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(120), nullable=False)
    department = db.Column(db.String(120))
    contact = db.Column(db.String(120))
    shift = db.Column(db.String(120))
    date_joined = db.Column(db.String(120))
    leave_available = db.Column(db.Integer, default=5)
    face_encoding = db.Column(db.LargeBinary)
    face_filename = db.Column(db.String(255))

class Attendance(db.Model):
    __tablename__ = "attendance"
    id = db.Column(db.Integer, primary_key=True)
    employee_id = db.Column(db.Integer, db.ForeignKey('employees.id'), nullable=True)
    date = db.Column(db.String(10), nullable=False)
    time_in = db.Column(db.String(5))
    time_out = db.Column(db.String(5))
    status = db.Column(db.String(50))
    status_in = db.Column(db.String(50))
    status_out = db.Column(db.String(50))
    location = db.Column(db.String(50))
    location_name = db.Column(db.String(255))
    time_in_photo = db.Column(db.String(255))
    time_out_photo = db.Column(db.String(255))
    is_late = db.Column(db.Boolean, default=False)
    is_undertime = db.Column(db.Boolean, default=False)
    is_overtime = db.Column(db.Boolean, default=False)
    session_number = db.Column(db.Integer, default=1)

class Leave(db.Model):
    __tablename__ = "leaves"
    id = db.Column(db.Integer, primary_key=True)
    employee_id = db.Column(db.Integer, db.ForeignKey('employees.id'), nullable=False)
    type = db.Column(db.String(50), nullable=False)
    start_date = db.Column(db.String(10), nullable=False)
    end_date = db.Column(db.String(10), nullable=False)
    reason = db.Column(db.String(255))
    status = db.Column(db.String(20), default="Pending")

# ===========================
# ROUTES
# ===========================
@app.route("/")
def home():
    return jsonify({"message": "Attendo API is running!"})

# Serve attendance photos safely
@app.route("/attendance_photos/<filename>")
def serve_attendance_photo(filename):
    return send_from_directory("attendance_photos", filename)

@app.route("/employee_faces/<filename>")
def serve_employee_face(filename):
    return send_from_directory("employee_faces", filename)

# --------------------------
# LEAVE ROUTES
# --------------------------
@app.route("/api/file_leave", methods=["POST"])
def file_leave():
    data = request.json
    leave_type = data.get("type")
    start_date = data.get("start_date")
    end_date = data.get("end_date")
    reason = data.get("reason")
    employee_id = data.get("employee_id")

    leave = Leave(
        employee_id=employee_id,
        type=leave_type,
        start_date=start_date,
        end_date=end_date,
        reason=reason,
        status="Pending"
    )
    db.session.add(leave)

    employee = Employee.query.get(employee_id)
    if employee:
        leave_days = (datetime.strptime(end_date, "%Y-%m-%d") - datetime.strptime(start_date, "%Y-%m-%d")).days + 1
        employee.leave_available = max(0, employee.leave_available - leave_days)

    db.session.commit()
    return jsonify({"message": "Leave request submitted", "leave": {
        "id": leave.id,
        "type": leave.type,
        "days": leave_days,
        "status": leave.status
    }}), 200

@app.route("/api/leaves", methods=["GET"])
def get_leaves():
    leaves = Leave.query.order_by(Leave.id.desc()).all()
    result = []
    for l in leaves:
        employee = Employee.query.get(l.employee_id)
        result.append({
            "id": l.id,
            "employee_id": l.employee_id,
            "employee_email": employee.email if employee else "Unknown",
            "employee_name": getattr(employee, "name", "Unknown"),
            "type": l.type,
            "start_date": l.start_date,
            "end_date": l.end_date,
            "reason": l.reason,
            "status": l.status
        })
    return jsonify(result), 200

@app.route("/api/leave/<int:id>/approve", methods=["PATCH"])
def approve_leave(id):
    leave = Leave.query.get(id)
    if not leave:
        return jsonify({"error": "Leave not found"}), 404
    leave.status = "Approved"
    db.session.commit()
    return jsonify({"message": "Leave approved"}), 200

@app.route("/api/leave/<int:id>/reject", methods=["PATCH"])
def reject_leave(id):
    leave = Leave.query.get(id)
    if not leave:
        return jsonify({"error": "Leave not found"}), 404
    leave.status = "Rejected"
    db.session.commit()
    return jsonify({"message": "Leave rejected"}), 200

# --------------------------
# ADMIN ROUTES
# --------------------------
@app.route("/api/admin/register", methods=["POST"])
def admin_register():
    data = request.json
    email = data.get("email")
    password = data.get("password")
    if not email or not password:
        return jsonify({"error": "Missing email or password"}), 400
    if Admin.query.filter_by(email=email).first():
        return jsonify({"error": "Admin already exists"}), 400
    hashed_pw = bcrypt.generate_password_hash(password).decode("utf-8")
    admin = Admin(email=email, password=hashed_pw)
    db.session.add(admin)
    db.session.commit()
    return jsonify({"message": "Admin registered successfully"}), 200

@app.route("/api/admin/login", methods=["POST"])
def admin_login():
    data = request.json
    email = data.get("email")
    password = data.get("password")
    admin = Admin.query.filter_by(email=email).first()
    if admin and bcrypt.check_password_hash(admin.password, password):
        return jsonify({"message": "Login successful", "admin": {"id": admin.id, "email": admin.email}}), 200
    return jsonify({"error": "Invalid credentials"}), 401

# --------------------------
# EMPLOYEE ROUTES
# --------------------------
@app.route("/api/register", methods=["POST"])
def register_employee():
    data = request.json
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")
    department = data.get("department")
    contact = data.get("contact")
    shift = data.get("shift")
    face_base64 = data.get("face")

    if not email or not password:
        return jsonify({"error": "Missing email or password"}), 400
    if Employee.query.filter_by(email=email).first():
        return jsonify({"error": "Employee already exists"}), 400

    hashed_pw = bcrypt.generate_password_hash(password).decode("utf-8")
    face_filename = None
    if face_base64:
        os.makedirs("employee_faces", exist_ok=True)
        face_bytes = base64.b64decode(face_base64)
        face_filename = f"face_{email.replace('@', '_').replace('.', '_')}.jpg"
        with open(os.path.join("employee_faces", face_filename), "wb") as f:
            f.write(face_bytes)

    new_employee = Employee(
        name=name,
        email=email,
        password=hashed_pw,
        department=department,
        contact=contact,
        shift=shift,
        date_joined=datetime.now().strftime("%Y-%m-%d"),
        face_filename=face_filename
    )
    db.session.add(new_employee)
    db.session.commit()
    return jsonify({"message": "Employee registered successfully"}), 201

@app.route("/api/employees", methods=["GET"])
def get_employees():
    employees = Employee.query.all()
    result = []
    for e in employees:
        result.append({
            "id": e.id,
            "name": e.name,
            "email": e.email,
            "department": e.department,
            "contact": e.contact,
            "shift": e.shift,
            "date_joined": e.date_joined,
            "face_image": f"http://10.0.3.134:5000/employee_faces/{e.face_filename}" if e.face_filename else None
        })
    return jsonify(result), 200

# --------------------------
# EMPLOYEE LOGIN
# --------------------------
@app.route("/api/login", methods=["POST"])
def employee_login():
    data = request.json
    email = data.get("email")
    password = data.get("password")
    employee = Employee.query.filter_by(email=email).first()
    if employee and bcrypt.check_password_hash(employee.password, password):
        return jsonify({
            "id": employee.id,
            "email": employee.email,
            "department": employee.department,
            "contact": employee.contact,
            "shift": employee.shift
        }), 200
    return jsonify({"error": "Invalid credentials"}), 401



# =====================================
# ========== BACKEND (FLASK) ==========
#=====================================

# ADD this route to your Flask backend

from flask import request, jsonify
from PIL import Image, ImageDraw, ImageFont
import base64, io, os
from datetime import datetime


@app.route("/attendance_with_watermark", methods=["POST"])
def attendance_with_watermark():
    data = request.get_json()
    b64 = data.get("photo")
    email = data.get("email")
    att_type = data.get("type")  # "time_in" or "time_out"

    if not b64:
        return jsonify({"success": False, "message": "No photo provided"})

    # Decode Base64
    img_bytes = base64.b64decode(b64)
    image = Image.open(io.BytesIO(img_bytes))

    # Apply watermark
    draw = ImageDraw.Draw(image)
    font = ImageFont.load_default()

    timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    watermark_text = f"{email} | {att_type.upper()} | {timestamp}"

    draw.text((20, 20), watermark_text, fill="white", font=font)

    # Save final image
    filename = f"{email}_{att_type}_{int(datetime.datetime.now().timestamp())}.jpg"
    save_path = os.path.join("attendance_photos", filename)
    image.save(save_path)

    return jsonify({
        "success": True,
        "photo_url": f"http://10.0.3.134:5000/attendance_photos/{filename}",
        "filename": filename,
    })






# --------------------------
# ATTENDANCE ROUTES
# --------------------------
@app.route("/api/attendance", methods=["POST"])
def attendance_post():
    data = request.get_json()
    latitude = data.get("latitude")
    longitude = data.get("longitude")
    photo_data = data.get("photo")
    employee_id = data.get("employee_id")

    if not all([latitude, longitude, photo_data, employee_id]):
        return jsonify({"error": "Missing data"}), 400

    now = datetime.now()
    date_str = now.strftime("%Y-%m-%d")
    time_str = now.strftime("%H:%M")

    distance = geopy.distance.distance((latitude, longitude), CONSOLACION_COORDS).km
    within_radius = distance <= RADIUS_KM

    place_name = None
    try:
        geolocator = Nominatim(user_agent="attendo_app")
        loc = geolocator.reverse(f"{latitude}, {longitude}", exactly_one=True, timeout=10)
        if loc and loc.address:
            place_name = loc.address
    except Exception as e:
        print("Reverse geocode failed:", e)

    if photo_data.startswith("data:image"):
        photo_data = photo_data.split(",")[1]
    if len(photo_data) % 4:
        photo_data += "=" * (4 - len(photo_data) % 4)

    os.makedirs("attendance_photos", exist_ok=True)
    photo_filename = f"attendance_{employee_id}_{now.strftime('%Y%m%d_%H%M%S')}.jpg"
    with open(os.path.join("attendance_photos", photo_filename), "wb") as f:
        f.write(base64.b64decode(photo_data))

    last_record = Attendance.query.filter_by(employee_id=employee_id, date=date_str)\
                    .order_by(Attendance.session_number.desc()).first()

    if last_record and last_record.time_in and not last_record.time_out:
        record = last_record
        record.time_out = time_str
        record.time_out_photo = photo_filename
        t = datetime.strptime(time_str, "%H:%M").time()
        if t < time(17, 0):
            record.status_out = "Undertime"
            record.is_undertime = True
        elif t > time(17, 0):
            record.status_out = "Overtime"
            record.is_overtime = True
        else:
            record.status_out = "On Time"
    else:
        session_number = last_record.session_number + 1 if last_record else 1
        record = Attendance(
            employee_id=employee_id,
            date=date_str,
            session_number=session_number,
            time_in=time_str,
            time_in_photo=photo_filename
        )
        if not within_radius:
            record.status_in = "Absent"
        else:
            t = datetime.strptime(time_str, "%H:%M").time()
            if t > time(9, 0):
                record.status_in = "Late"
                record.is_late = True
            else:
                record.status_in = "Present"
        db.session.add(record)

    record.location = f"{latitude},{longitude}"
    record.location_name = place_name
    record.status = f"{record.status_in or ''} / {record.status_out or ''}".strip(" /")
    db.session.commit()

    employee = Employee.query.get(employee_id)
    return jsonify({
        "message": "Attendance recorded successfully",
        "record": {
            "employee_id": employee_id,
            "employee_name": employee.name if employee else "",
            "department": employee.department if employee else "",
            "date": record.date,
            "time_in": record.time_in,
            "time_out": record.time_out,
            "status": record.status,
            "status_in": record.status_in,
            "status_out": record.status_out,
            "location": record.location,
            "location_name": record.location_name,
            "timeInPhoto": f"http://10.0.3.134:5000/attendance_photos/{record.time_in_photo}" if record.time_in_photo else None,
            "timeOutPhoto": f"http://10.0.3.134:5000/attendance_photos/{record.time_out_photo}" if record.time_out_photo else None,
            "is_late": record.is_late,
            "is_undertime": record.is_undertime,
            "is_overtime": record.is_overtime,
            "session_number": record.session_number
        }
    }), 200

@app.route("/api/attendance", methods=["GET"])
def get_all_attendance():
    records = Attendance.query.order_by(Attendance.id.desc()).all()
    result = []
    for r in records:
        emp = Employee.query.get(r.employee_id)
        lat, lng = None, None
        if r.location:
            try:
                lat, lng = map(float, r.location.split(","))
            except:
                pass
        result.append({
            "id": r.id,
            "employee_id": r.employee_id,
            "employee_name": emp.name if emp else "Unknown",
            "department": emp.department if emp else "",
            "date": r.date,
            "time_in": r.time_in,
            "time_out": r.time_out,
            "status": r.status,
            "status_in": r.status_in,
            "status_out": r.status_out,
            "timeInPhoto": f"http://10.0.3.134:5000/attendance_photos/{r.time_in_photo}" if r.time_in_photo else None,
            "timeOutPhoto": f"http://10.0.3.134:5000/attendance_photos/{r.time_out_photo}" if r.time_out_photo else None,
            "location_name": r.location_name,
            "latitude": lat,
            "longitude": lng,
            "is_late": r.is_late,
            "is_undertime": r.is_undertime,
            "is_overtime": r.is_overtime,
            "session_number": r.session_number
        })
    return jsonify(result), 200

if __name__ == "__main__":
    with app.app_context():
        db.create_all()
        insp = db.inspect(db.engine)
        cols = [c["name"] for c in insp.get_columns("attendance")]

        columns_to_add = {
            "status_in": "ALTER TABLE attendance ADD COLUMN status_in VARCHAR(50)",
            "status_out": "ALTER TABLE attendance ADD COLUMN status_out VARCHAR(50)",
            "session_number": "ALTER TABLE attendance ADD COLUMN session_number INTEGER DEFAULT 1"
        }
        for col_name, ddl in columns_to_add.items():
            if col_name not in cols:
                try:
                    db.session.execute(text(ddl))
                    db.session.commit()
                    print(f"Column '{col_name}' added successfully.")
                except Exception as e:
                    print(f"Could not add '{col_name}':", e)

        records = Attendance.query.order_by(Attendance.employee_id, Attendance.date, Attendance.id).all()
        last_emp_date = None
        session_counter = 1
        for rec in records:
            key = (rec.employee_id, rec.date)
            if key != last_emp_date:
                session_counter = 1
                last_emp_date = key
            if rec.session_number is None:
                rec.session_number = session_counter
            session_counter += 1
        db.session.commit()
        print("Existing records updated with session_number.")

    app.run(host="0.0.0.0", port=5000, debug=True)
