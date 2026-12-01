<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function respond(int $status, array $data): void
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_SLASHES);
    exit;
}

function input(): array
{
    $data = json_decode(file_get_contents('php://input'), true);
    if (!is_array($data)) {
        respond(400, ['error' => 'Invalid request data.']);
    }
    return $data;
}

function userData(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'role' => $row['role'],
        'email' => $row['email'],
        'name' => $row['name'],
        'studentId' => $row['student_id'],
        'course' => $row['course'],
        'accessKey' => $row['org_id'],
        'members' => $row['members'] === null ? null : (int) $row['members'],
        'description' => $row['description'],
        'status' => $row['status'],
    ];
}

function findUser(PDO $db, int $id): ?array
{
    $query = $db->prepare('SELECT * FROM users WHERE id = ?');
    $query->execute([$id]);
    $row = $query->fetch(PDO::FETCH_ASSOC);
    return $row ?: null;
}

function orgEventData(array $row): array
{
    $reviewStatuses = [
        'pending' => 'Pending review',
        'approved' => 'Live',
        'rejected' => 'Rejected',
        'on_hold' => 'Pending review',
    ];
    return [
        'id' => 2500000000 + (int) $row['id'],
        'databaseId' => (int) $row['id'],
        'title' => $row['title'],
        'category' => $row['category'],
        'date' => $row['event_date'],
        'time' => $row['event_time'],
        'venue' => $row['venue'],
        'capacity' => (int) $row['capacity'],
        'description' => $row['description'],
        'image' => $row['image'],
        'orgId' => $row['org_id'],
        'orgName' => $row['org_name'] ?? $row['org_id'],
        'orgCourse' => $row['org_course'] ?? '',
        'status' => $reviewStatuses[$row['review_status']],
        'revision' => $row['review_status'] === 'on_hold',
        'cancelled' => (bool) $row['cancelled'],
        'persistent' => true,
    ];
}

$action = $_GET['action'] ?? '';
if (!in_array($action, ['login', 'register', 'session', 'logout', 'organizations', 'organization-status', 'event-registrations', 'event-management'], true)) {
    respond(404, ['error' => 'Unknown action.']);
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['error' => 'POST requests are required.']);
}

$host = getenv('DB_HOST') ?: '127.0.0.1';
$database = getenv('DB_NAME') ?: 'campus_event_companion';
$username = getenv('DB_USER') ?: 'root';
$password = getenv('DB_PASS') ?: '';

try {
    $db = new PDO(
        "mysql:host={$host};dbname={$database};charset=utf8mb4",
        $username,
        $password,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]
    );
} catch (PDOException $error) {
    error_log('Campus Event Companion database connection failed: ' . $error->getMessage());
    respond(500, ['error' => 'Cannot connect to the database. Import database.sql and start MySQL in XAMPP.']);
}

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

if ($action === 'session') {
    $user = isset($_SESSION['user_id']) ? findUser($db, (int) $_SESSION['user_id']) : null;
    if (!$user || $user['status'] !== 'approved') {
        unset($_SESSION['user_id']);
        respond(200, ['user' => null]);
    }
    respond(200, ['user' => userData($user)]);
}

if ($action === 'logout') {
    $_SESSION = [];
    session_destroy();
    respond(200, ['ok' => true]);
}

if ($action === 'organizations' || $action === 'organization-status') {
    $sessionUser = isset($_SESSION['user_id']) ? findUser($db, (int) $_SESSION['user_id']) : null;
    if (!$sessionUser || $sessionUser['role'] !== 'admin' || $sessionUser['status'] !== 'approved') {
        respond(403, ['error' => 'Only an admin can manage organization accounts.']);
    }

    if ($action === 'organizations') {
        $query = $db->query(
            "SELECT name, email, course, org_id, members, description, status
             FROM users WHERE role = 'org' ORDER BY created_at DESC"
        );
        $organizations = array_map(static function (array $row): array {
            return [
                'name' => $row['name'],
                'email' => $row['email'],
                'course' => $row['course'],
                'orgId' => $row['org_id'],
                'members' => (int) $row['members'],
                'description' => $row['description'],
                'status' => $row['status'],
            ];
        }, $query->fetchAll());
        respond(200, ['organizations' => $organizations]);
    }

    $data = input();
    $orgId = trim((string) ($data['orgId'] ?? ''));
    $status = (string) ($data['status'] ?? '');
    if ($orgId === '' || !in_array($status, ['approved', 'rejected'], true)) {
        respond(422, ['error' => 'Choose an organization and a valid approval status.']);
    }
    $query = $db->prepare("UPDATE users SET status = ? WHERE role = 'org' AND org_id = ?");
    $query->execute([$status, $orgId]);
    $query = $db->prepare("SELECT id FROM users WHERE role = 'org' AND org_id = ?");
    $query->execute([$orgId]);
    if (!$query->fetch()) {
        respond(404, ['error' => 'Organization account not found.']);
    }
    respond(200, ['ok' => true]);
}

if ($action === 'event-registrations') {
    $sessionUser = isset($_SESSION['user_id']) ? findUser($db, (int) $_SESSION['user_id']) : null;
    if (!$sessionUser || $sessionUser['role'] !== 'student' || $sessionUser['status'] !== 'approved') {
        respond(403, ['error' => 'Log in with a student account to manage event registrations.']);
    }

    $data = input();
    $operation = (string) ($data['operation'] ?? 'list');
    $userId = (int) $sessionUser['id'];
    if ($operation === 'list') {
        $query = $db->prepare(
            "SELECT event_id, ticket_code, status FROM event_registrations
             WHERE user_id = ? AND status != 'Cancelled' ORDER BY registered_at DESC"
        );
        $query->execute([$userId]);
        $registrations = array_map(static function (array $row) use ($sessionUser): array {
            return [
                'eventId' => (int) $row['event_id'],
                'name' => $sessionUser['name'],
                'email' => $sessionUser['email'],
                'status' => $row['status'],
                'ticket' => $row['ticket_code'],
                'persistent' => true,
            ];
        }, $query->fetchAll());
        respond(200, ['registrations' => $registrations]);
    }

    $eventId = filter_var($data['eventId'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if ($eventId === false) {
        respond(422, ['error' => 'Choose a valid event.']);
    }

    if ($operation === 'cancel') {
        $query = $db->prepare(
            "UPDATE event_registrations SET status = 'Cancelled'
             WHERE user_id = ? AND event_id = ? AND status != 'Cancelled'"
        );
        $query->execute([$userId, $eventId]);
        if ($query->rowCount() === 0) {
            respond(404, ['error' => 'Your active registration was not found.']);
        }
        respond(200, ['ok' => true]);
    }

    if ($operation !== 'register') {
        respond(422, ['error' => 'Unknown registration operation.']);
    }

    if ($eventId >= 2500000000) {
        $databaseEventId = $eventId - 2500000000;
        $query = $db->prepare(
            "SELECT id FROM org_events
             WHERE id = ? AND review_status = 'approved' AND cancelled = 0"
        );
        $query->execute([$databaseEventId]);
        if (!$query->fetch()) {
            respond(404, ['error' => 'This organization event is not available for registration.']);
        }
    }

    $ticket = 'CEC-' . date('ymd') . '-' . strtoupper(bin2hex(random_bytes(4)));
    try {
        $db->beginTransaction();
        $query = $db->prepare(
            'SELECT status FROM event_registrations WHERE user_id = ? AND event_id = ? FOR UPDATE'
        );
        $query->execute([$userId, $eventId]);
        $existing = $query->fetch();
        if ($existing && $existing['status'] !== 'Cancelled') {
            $db->rollBack();
            respond(409, ['error' => 'You are already registered for this event.']);
        }
        if ($existing) {
            $query = $db->prepare(
                "UPDATE event_registrations SET ticket_code = ?, status = 'Pending', registered_at = CURRENT_TIMESTAMP
                 WHERE user_id = ? AND event_id = ?"
            );
            $query->execute([$ticket, $userId, $eventId]);
        } else {
            $query = $db->prepare(
                'INSERT INTO event_registrations (user_id, event_id, ticket_code) VALUES (?, ?, ?)'
            );
            $query->execute([$userId, $eventId, $ticket]);
        }
        $db->commit();
    } catch (PDOException $error) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        if ($error->getCode() === '23000') {
            respond(409, ['error' => 'You are already registered for this event.']);
        }
        error_log('Campus Event Companion event registration failed: ' . $error->getMessage());
        respond(500, ['error' => 'Could not save your registration. Please try again.']);
    }

    respond(201, ['registration' => [
        'eventId' => (int) $eventId,
        'name' => $sessionUser['name'],
        'email' => $sessionUser['email'],
        'status' => 'Pending',
        'ticket' => $ticket,
        'persistent' => true,
    ]]);
}

if ($action === 'event-management') {
    $sessionUser = isset($_SESSION['user_id']) ? findUser($db, (int) $_SESSION['user_id']) : null;
    if (!$sessionUser || $sessionUser['status'] !== 'approved'
        || !in_array($sessionUser['role'], ['org', 'admin', 'student'], true)) {
        respond(403, ['error' => 'Log in to view organization events.']);
    }

    $data = input();
    $operation = (string) ($data['operation'] ?? 'list');
    if ($operation === 'list') {
        $select = 'SELECT e.*, u.name AS org_name, u.course AS org_course
                   FROM org_events e JOIN users u ON u.org_id = e.org_id';
        if ($sessionUser['role'] === 'student') {
            $query = $db->prepare(
                $select . " WHERE e.review_status = 'approved' ORDER BY e.event_date, e.event_time"
            );
            $query->execute();
        } elseif ($sessionUser['role'] === 'org') {
            $query = $db->prepare($select . ' WHERE e.org_id = ? ORDER BY e.created_at DESC');
            $query->execute([$sessionUser['org_id']]);
        } else {
            $query = $db->query($select . ' ORDER BY e.created_at DESC');
        }
        respond(200, ['events' => array_map('orgEventData', $query->fetchAll())]);
    }

    if ($operation === 'save') {
        if ($sessionUser['role'] !== 'org') {
            respond(403, ['error' => 'Only organizations can submit and revise events.']);
        }
        $title = trim((string) ($data['title'] ?? ''));
        $category = trim((string) ($data['category'] ?? ''));
        $eventDate = trim((string) ($data['date'] ?? ''));
        $eventTime = trim((string) ($data['time'] ?? ''));
        $venue = trim((string) ($data['venue'] ?? ''));
        $description = trim((string) ($data['description'] ?? ''));
        $image = $data['image'] ?? null;
        $capacity = filter_var($data['capacity'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 100000]]);
        $dateValue = DateTime::createFromFormat('!Y-m-d', $eventDate);
        $validDate = $dateValue && $dateValue->format('Y-m-d') === $eventDate;
        $categories = ['Academic', 'Sports', 'Social', 'Workshop', 'Arts'];
        if ($title === '' || strlen($title) > 180 || !in_array($category, $categories, true)
            || !$validDate || $eventTime === '' || strlen($eventTime) > 20
            || $venue === '' || strlen($venue) > 255 || $capacity === false
            || $description === '' || strlen($description) > 60000
            || ($image !== null && (!is_string($image) || strlen($image) > 8000000
                || !preg_match('/^data:image\/(?:jpeg|png|gif|webp);base64,/', $image)))) {
            respond(422, ['error' => 'Check the event details and try again.']);
        }

        $databaseEventId = filter_var($data['databaseId'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
        if ($databaseEventId !== false) {
            $query = $db->prepare(
                "UPDATE org_events
                 SET title = ?, category = ?, event_date = ?, event_time = ?, venue = ?,
                     capacity = ?, description = ?, image = ?, review_status = 'pending', cancelled = 0
                 WHERE id = ? AND org_id = ? AND review_status IN ('rejected', 'on_hold')"
            );
            $query->execute([
                $title, $category, $eventDate, $eventTime, $venue, $capacity, $description, $image,
                $databaseEventId, $sessionUser['org_id'],
            ]);
            $query = $db->prepare('SELECT * FROM org_events WHERE id = ? AND org_id = ?');
            $query->execute([$databaseEventId, $sessionUser['org_id']]);
            $event = $query->fetch();
            if (!$event) {
                respond(404, ['error' => 'Event not found for this organization.']);
            }
            if ($event['review_status'] !== 'pending') {
                respond(409, ['error' => 'Only events sent back for revision can be resubmitted.']);
            }
        } else {
            $query = $db->prepare(
                "INSERT INTO org_events
                 (org_id, title, category, event_date, event_time, venue, capacity, description, image)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
            );
            $query->execute([
                $sessionUser['org_id'], $title, $category, $eventDate, $eventTime, $venue,
                $capacity, $description, $image,
            ]);
            $query = $db->prepare('SELECT * FROM org_events WHERE id = ?');
            $query->execute([(int) $db->lastInsertId()]);
            $event = $query->fetch();
        }
        respond(200, ['event' => orgEventData($event)]);
    }

    $databaseEventId = filter_var($data['databaseId'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if ($databaseEventId === false) {
        respond(422, ['error' => 'Choose a valid organization event.']);
    }

    if ($operation === 'review') {
        if ($sessionUser['role'] !== 'admin') {
            respond(403, ['error' => 'Only an admin can review organization events.']);
        }
        $status = (string) ($data['status'] ?? '');
        $reviewStatus = [
            'Live' => 'approved',
            'Rejected' => 'rejected',
            'Pending review' => 'on_hold',
        ][$status] ?? null;
        if ($reviewStatus === null) {
            respond(422, ['error' => 'Choose a valid review decision.']);
        }
        $query = $db->prepare('UPDATE org_events SET review_status = ? WHERE id = ? AND cancelled = 0');
        $query->execute([$reviewStatus, $databaseEventId]);
        $query = $db->prepare('SELECT * FROM org_events WHERE id = ?');
        $query->execute([$databaseEventId]);
        $event = $query->fetch();
        if (!$event) {
            respond(404, ['error' => 'Organization event not found.']);
        }
        respond(200, ['event' => orgEventData($event)]);
    }

    if ($operation === 'cancel') {
        if ($sessionUser['role'] !== 'org') {
            respond(403, ['error' => 'Only the organization that owns the event can cancel it.']);
        }
        $query = $db->prepare('UPDATE org_events SET cancelled = 1 WHERE id = ? AND org_id = ?');
        $query->execute([$databaseEventId, $sessionUser['org_id']]);
        if ($query->rowCount() === 0) {
            $query = $db->prepare('SELECT id FROM org_events WHERE id = ? AND org_id = ? AND cancelled = 1');
            $query->execute([$databaseEventId, $sessionUser['org_id']]);
            if (!$query->fetch()) {
                respond(404, ['error' => 'Event not found for this organization.']);
            }
        }
        respond(200, ['ok' => true]);
    }

    respond(422, ['error' => 'Unknown event management operation.']);
}

$data = input();

if ($action === 'login') {
    $email = strtolower(trim((string) ($data['email'] ?? '')));
    $plainPassword = (string) ($data['password'] ?? '');
    $role = (string) ($data['role'] ?? '');
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $plainPassword === ''
        || !in_array($role, ['student', 'org', 'admin'], true)) {
        respond(422, ['error' => 'Enter a valid email and password.']);
    }

    $query = $db->prepare('SELECT * FROM users WHERE email = ? LIMIT 1');
    $query->execute([$email]);
    $user = $query->fetch();
    if (!$user || !password_verify($plainPassword, $user['password_hash']) || $user['role'] !== $role) {
        respond(401, ['error' => 'Wrong email or password for this account type.']);
    }
    if ($user['status'] === 'pending') {
        respond(403, ['error' => 'Your organization is waiting for admin approval.']);
    }
    if ($user['status'] === 'rejected') {
        respond(403, ['error' => 'This organization was not approved.']);
    }

    session_regenerate_id(true);
    $_SESSION['user_id'] = (int) $user['id'];
    respond(200, ['user' => userData($user)]);
}

$role = (string) ($data['role'] ?? '');
$name = trim((string) ($data['name'] ?? ''));
$plainPassword = (string) ($data['password'] ?? '');
if (!in_array($role, ['student', 'org'], true)) {
    respond(422, ['error' => 'Admin accounts are created by the system administrator.']);
}
if ($name === '' || strlen($name) > 150 || strlen($plainPassword) < 8) {
    respond(422, ['error' => 'Enter a name and a password with at least 8 characters.']);
}

if ($role === 'student') {
    $email = strtolower(trim((string) ($data['email'] ?? '')));
    $studentId = trim((string) ($data['studentId'] ?? ''));
    $course = trim((string) ($data['course'] ?? ''));
    $schoolDomain = '@ortigas-cainta.sti.edu.ph';
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || !str_ends_with($email, $schoolDomain)) {
        respond(422, ['error' => 'Use a valid school email ending in ' . $schoolDomain . '.']);
    }
    if ($studentId === '' || strlen($studentId) > 50 || $course === '' || strlen($course) > 150) {
        respond(422, ['error' => 'Enter your student ID and course.']);
    }
    $fields = ['role', 'email', 'password_hash', 'name', 'student_id', 'course', 'status'];
    $values = [$role, $email, password_hash($plainPassword, PASSWORD_DEFAULT), $name, $studentId, $course, 'approved'];
} else {
    $orgId = trim((string) ($data['orgId'] ?? ''));
    $course = trim((string) ($data['course'] ?? ''));
    $description = trim((string) ($data['description'] ?? ''));
    $members = filter_var($data['members'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    $emailSlug = strtolower((string) preg_replace('/[^a-z0-9]/i', '', $name));
    if (!preg_match('/^[a-zA-Z0-9_-]{1,80}$/', $orgId) || $course === '' || strlen($course) > 150
        || $description === '' || strlen($description) > 60000 || $members === false || $emailSlug === '') {
        respond(422, ['error' => 'Enter an organization name, ID, course, description, and member count.']);
    }
    $email = $emailSlug . '@ortigas-cainta.sti.edu.ph';
    $fields = ['role', 'email', 'password_hash', 'name', 'course', 'org_id', 'members', 'description', 'status'];
    $values = [$role, $email, password_hash($plainPassword, PASSWORD_DEFAULT), $name, $course, $orgId, $members, $description, 'pending'];
}

$placeholders = implode(', ', array_fill(0, count($fields), '?'));
$columns = implode(', ', $fields);
try {
    $query = $db->prepare("INSERT INTO users ({$columns}) VALUES ({$placeholders})");
    $query->execute($values);
} catch (PDOException $error) {
    if ($error->getCode() === '23000') {
        respond(409, ['error' => 'That email or organization ID is already registered.']);
    }
    error_log('Campus Event Companion registration failed: ' . $error->getMessage());
    respond(500, ['error' => 'Account registration failed. Please try again.']);
}

$user = findUser($db, (int) $db->lastInsertId());
respond(201, ['user' => userData($user)]);
