<?php
require_once 'db.php';

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

$method   = $_SERVER['REQUEST_METHOD'];
$resource = strtolower($_GET['resource'] ?? '');
$id       = isset($_GET['id']) ? (int)$_GET['id'] : 0;
$input    = json_decode(file_get_contents('php://input'), true) ?? [];
$conn     = getConn();

if ($resource === 'students') {
    if      ($method === 'GET'    && $id === 0) listStudents($conn);
    elseif  ($method === 'GET'    && $id > 0)   showStudent($conn, $id);
    elseif  ($method === 'POST')                createStudent($conn, $input);
    elseif  ($method === 'PUT'    && $id > 0)   updateStudent($conn, $id, $input);
    elseif  ($method === 'DELETE' && $id > 0)   deleteStudent($conn, $id);
    else respond(['error' => 'Bad request'], 400);
} elseif ($resource === 'grades') {
    $sid = isset($_GET['student_id']) ? (int)$_GET['student_id'] : 0;
    if      ($method === 'GET')                 listGrades($conn, $sid);
    elseif  ($method === 'POST')                createGrade($conn, $input);
    elseif  ($method === 'DELETE' && $id > 0)   deleteGrade($conn, $id);
    else respond(['error' => 'Bad request'], 400);
} elseif ($resource === 'stats') {
    getStats($conn);
} else {
    respond(['error' => 'Resource not found'], 404);
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function respond(mixed $data, int $code = 200): void {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function rows(mysqli_result $r): array {
    $out = [];
    while ($row = $r->fetch_assoc()) $out[] = $row;
    return $out;
}

// ── Students ──────────────────────────────────────────────────────────────────

function listStudents(mysqli $conn): void {
    respond(rows($conn->query("SELECT * FROM students ORDER BY created_at DESC")));
}

function showStudent(mysqli $conn, int $id): void {
    $st = $conn->prepare("SELECT * FROM students WHERE id = ?");
    $st->bind_param('i', $id);
    $st->execute();
    $row = $st->get_result()->fetch_assoc();
    $row ? respond($row) : respond(['error' => 'Student not found'], 404);
}

function createStudent(mysqli $conn, array $d): void {
    if (empty($d['name']) || empty($d['email'])) respond(['error' => 'Name and email are required'], 422);

    $name   = trim($d['name']);
    $email  = trim($d['email']);
    $phone  = trim($d['phone'] ?? '');
    $dept   = trim($d['department'] ?? '');
    $year   = (int)($d['year'] ?? 1);
    $enroll = $d['enroll_date'] ?? date('Y-m-d');
    $status = in_array($d['status'] ?? '', ['active','inactive','graduated']) ? $d['status'] : 'active';

    $st = $conn->prepare("INSERT INTO students (name,email,phone,department,year,enroll_date,status) VALUES (?,?,?,?,?,?,?)");
    $st->bind_param('ssssiss', $name, $email, $phone, $dept, $year, $enroll, $status);
    if (!$st->execute()) respond(['error' => $conn->error], 400);
    showStudent($conn, (int)$conn->insert_id);
}

function updateStudent(mysqli $conn, int $id, array $d): void {
    $name   = trim($d['name'] ?? '');
    $email  = trim($d['email'] ?? '');
    $phone  = trim($d['phone'] ?? '');
    $dept   = trim($d['department'] ?? '');
    $year   = (int)($d['year'] ?? 1);
    $enroll = $d['enroll_date'] ?? date('Y-m-d');
    $status = in_array($d['status'] ?? '', ['active','inactive','graduated']) ? $d['status'] : 'active';

    $st = $conn->prepare("UPDATE students SET name=?,email=?,phone=?,department=?,year=?,enroll_date=?,status=? WHERE id=?");
    $st->bind_param('ssssissi', $name, $email, $phone, $dept, $year, $enroll, $status, $id);
    $st->execute();
    showStudent($conn, $id);
}

function deleteStudent(mysqli $conn, int $id): void {
    $st = $conn->prepare("DELETE FROM students WHERE id = ?");
    $st->bind_param('i', $id);
    $st->execute();
    respond(['success' => true, 'id' => $id]);
}

// ── Grades ────────────────────────────────────────────────────────────────────

function listGrades(mysqli $conn, int $sid): void {
    if ($sid > 0) {
        $st = $conn->prepare("SELECT * FROM grades WHERE student_id = ? ORDER BY id DESC");
        $st->bind_param('i', $sid);
        $st->execute();
        respond(rows($st->get_result()));
    } else {
        respond(rows($conn->query("SELECT * FROM grades ORDER BY id DESC")));
    }
}

function createGrade(mysqli $conn, array $d): void {
    if (empty($d['student_id']) || empty($d['subject']) || empty($d['grade'])) {
        respond(['error' => 'student_id, subject and grade are required'], 422);
    }
    $sid      = (int)$d['student_id'];
    $subject  = trim($d['subject']);
    $grade    = trim($d['grade']);
    $credits  = (int)($d['credits'] ?? 3);
    $semester = trim($d['semester'] ?? '');

    $st = $conn->prepare("INSERT INTO grades (student_id,subject,grade,credits,semester) VALUES (?,?,?,?,?)");
    $st->bind_param('issis', $sid, $subject, $grade, $credits, $semester);
    if (!$st->execute()) respond(['error' => $conn->error], 400);
    respond(['id' => (int)$conn->insert_id, 'student_id' => $sid, 'subject' => $subject, 'grade' => $grade, 'credits' => $credits, 'semester' => $semester], 201);
}

function deleteGrade(mysqli $conn, int $id): void {
    $st = $conn->prepare("DELETE FROM grades WHERE id = ?");
    $st->bind_param('i', $id);
    $st->execute();
    respond(['success' => true, 'id' => $id]);
}

// ── Stats ─────────────────────────────────────────────────────────────────────

function getStats(mysqli $conn): void {
    $total  = (int)$conn->query("SELECT COUNT(*) FROM students")->fetch_row()[0];
    $active = (int)$conn->query("SELECT COUNT(*) FROM students WHERE status='active'")->fetch_row()[0];
    $grads  = (int)$conn->query("SELECT COUNT(*) FROM students WHERE status='graduated'")->fetch_row()[0];
    $depts  = rows($conn->query("SELECT department, COUNT(*) AS c FROM students WHERE department != '' GROUP BY department ORDER BY c DESC"));
    $gCount = (int)$conn->query("SELECT COUNT(*) FROM grades")->fetch_row()[0];
    respond(compact('total', 'active', 'grads', 'depts', 'gCount'));
}
