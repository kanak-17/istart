<?php
// config.php - Database configuration (FIXED VERSION)
if (!class_exists('DatabaseConfig')) {
    class DatabaseConfig {
        private $host = "localhost";
        private $db_name = "istart_keyword";
        private $username = "root";
        private $password = "";
        public $conn;

        public function getConnection() {
            $this->conn = null;
            try {
                $this->conn = new PDO("mysql:host=" . $this->host . ";dbname=" . $this->db_name, $this->username, $this->password);
                $this->conn->exec("set names utf8");
                $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            } catch(PDOException $exception) {
                echo "Connection error: " . $exception->getMessage();
                return null;
            }
            return $this->conn;
        }
    }
}
?>

<?php
// api.php - Main API handler (FIXED VERSION)
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

// Include database config
require_once 'config.php';

if (!class_exists('ChatbotAPI')) {
    class ChatbotAPI {
        private $conn;
        private $table_name = "answer";

        public function __construct() {
            $database = new DatabaseConfig();
            $this->conn = $database->getConnection();
            
            if (!$this->conn) {
                echo json_encode(array(
                    "success" => false,
                    "message" => "Database connection failed"
                ));
                exit;
            }
        }

        // Get all keywords
        public function getAllKeywords() {
            try {
                $query = "SELECT DISTINCT keyword FROM " . $this->table_name . " ORDER BY keyword ASC";
                $stmt = $this->conn->prepare($query);
                $stmt->execute();
                
                $keywords = array();
                while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                    $keywords[] = $row['keyword'];
                }
                
                return array(
                    "success" => true,
                    "keywords" => $keywords
                );
            } catch(PDOException $e) {
                return array(
                    "success" => false,
                    "message" => "Error fetching keywords: " . $e->getMessage()
                );
            }
        }

        // Get answers for a specific keyword
        public function getAnswers($keyword) {
            try {
                $query = "SELECT answer1, answer2, answer3, answer4 FROM " . $this->table_name . " WHERE LOWER(keyword) = LOWER(?) LIMIT 1";
                $stmt = $this->conn->prepare($query);
                $stmt->bindParam(1, $keyword);
                $stmt->execute();
                
                if ($stmt->rowCount() > 0) {
                    $row = $stmt->fetch(PDO::FETCH_ASSOC);
                    $answers = array();
                    
                    // Add non-empty answers to array
                    if (!empty($row['answer1'])) $answers[] = $row['answer1'];
                    if (!empty($row['answer2'])) $answers[] = $row['answer2'];
                    if (!empty($row['answer3'])) $answers[] = $row['answer3'];
                    if (!empty($row['answer4'])) $answers[] = $row['answer4'];
                    
                    return array(
                        "success" => true,
                        "keyword" => $keyword,
                        "answers" => $answers
                    );
                } else {
                    return array(
                        "success" => false,
                        "message" => "Keyword not found",
                        "keyword" => $keyword
                    );
                }
            } catch(PDOException $e) {
                return array(
                    "success" => false,
                    "message" => "Database error: " . $e->getMessage()
                );
            }
        }

        // Search for keywords (fuzzy search)
        public function searchKeywords($searchTerm) {
            try {
                $searchTerm = '%' . $searchTerm . '%';
                $query = "SELECT keyword, answer1, answer2, answer3, answer4 FROM " . $this->table_name . " 
                         WHERE LOWER(keyword) LIKE LOWER(?) 
                         ORDER BY 
                            CASE 
                                WHEN LOWER(keyword) = LOWER(TRIM(BOTH '%' FROM ?)) THEN 1
                                WHEN LOWER(keyword) LIKE CONCAT(LOWER(TRIM(BOTH '%' FROM ?)), '%') THEN 2
                                ELSE 3
                            END
                         LIMIT 5";
                
                $stmt = $this->conn->prepare($query);
                $cleanSearchTerm = trim($searchTerm, '%');
                $stmt->bindParam(1, $searchTerm);
                $stmt->bindParam(2, $cleanSearchTerm);
                $stmt->bindParam(3, $cleanSearchTerm);
                $stmt->execute();
                
                $results = array();
                while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                    $answers = array();
                    if (!empty($row['answer1'])) $answers[] = $row['answer1'];
                    if (!empty($row['answer2'])) $answers[] = $row['answer2'];
                    if (!empty($row['answer3'])) $answers[] = $row['answer3'];
                    if (!empty($row['answer4'])) $answers[] = $row['answer4'];
                    
                    $results[] = array(
                        "keyword" => $row['keyword'],
                        "answers" => $answers
                    );
                }
                
                return array(
                    "success" => true,
                    "results" => $results,
                    "search_term" => trim($searchTerm, '%')
                );
            } catch(PDOException $e) {
                return array(
                    "success" => false,
                    "message" => "Search error: " . $e->getMessage()
                );
            }
        }

        // Get all data formatted for React frontend
        public function getAllDataFormatted() {
            try {
                $query = "SELECT keyword, answer1, answer2, answer3, answer4 FROM " . $this->table_name . " ORDER BY keyword ASC";
                $stmt = $this->conn->prepare($query);
                $stmt->execute();
                
                $formattedData = array(
                    "keywords" => array()
                );
                
                while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                    $answers = array();
                    if (!empty($row['answer1'])) $answers[] = $row['answer1'];
                    if (!empty($row['answer2'])) $answers[] = $row['answer2'];
                    if (!empty($row['answer3'])) $answers[] = $row['answer3'];
                    if (!empty($row['answer4'])) $answers[] = $row['answer4'];
                    
                    $formattedData['keywords'][] = array(
                        "term" => $row['keyword'],
                        "answers" => $answers
                    );
                }
                
                return array(
                    "success" => true,
                    "data" => $formattedData
                );
            } catch(PDOException $e) {
                return array(
                    "success" => false,
                    "message" => "Error fetching data: " . $e->getMessage()
                );
            }
        }
    }
}

// Handle API requests
try {
    $api = new ChatbotAPI();
    $method = $_SERVER['REQUEST_METHOD'];
    $endpoint = isset($_GET['endpoint']) ? $_GET['endpoint'] : '';

    switch ($method) {
        case 'GET':
            switch ($endpoint) {
                case 'keywords':
                    echo json_encode($api->getAllKeywords());
                    break;
                    
                case 'answers':
                    if (isset($_GET['keyword'])) {
                        echo json_encode($api->getAnswers($_GET['keyword']));
                    } else {
                        echo json_encode(array("success" => false, "message" => "Keyword parameter required"));
                    }
                    break;
                    
                case 'search':
                    if (isset($_GET['q'])) {
                        echo json_encode($api->searchKeywords($_GET['q']));
                    } else {
                        echo json_encode(array("success" => false, "message" => "Search query parameter 'q' required"));
                    }
                    break;
                    
                case 'all':
                    echo json_encode($api->getAllDataFormatted());
                    break;
                    
                default:
                    echo json_encode(array("success" => false, "message" => "Invalid endpoint. Available endpoints: keywords, answers, search, all"));
                    break;
            }
            break;
            
        case 'POST':
            $input = json_decode(file_get_contents('php://input'), true);
            
            switch ($endpoint) {
                case 'search':
                    if (isset($input['query'])) {
                        echo json_encode($api->searchKeywords($input['query']));
                    } else {
                        echo json_encode(array("success" => false, "message" => "Query parameter required"));
                    }
                    break;
                    
                default:
                    echo json_encode(array("success" => false, "message" => "Invalid POST endpoint"));
                    break;
            }
            break;
            
        default:
            echo json_encode(array("success" => false, "message" => "Method not allowed"));
            break;
    }
} catch (Exception $e) {
    echo json_encode(array(
        "success" => false,
        "message" => "Server error: " . $e->getMessage()
    ));
}
?>