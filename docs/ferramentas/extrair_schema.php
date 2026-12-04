<?php
// Roda as migrations do Canela num MariaDB descartável (com tabelas stub do core) e grava o schema real
// (colunas, tipos, chaves, FKs) em docs/ferramentas/schema.json.
//   php -d extension=pdo_mysql -d extension=mbstring -d extension=openssl extrair_schema.php <vendor/autoload.php> <porta>
require $argv[1];
$porta = (int) ($argv[2] ?? 3399);
$raiz = dirname(__DIR__, 2);

$capsule = new Illuminate\Database\Capsule\Manager();
$capsule->addConnection(['driver' => 'mysql', 'host' => '127.0.0.1', 'port' => $porta, 'database' => 'canela',
    'username' => 'root', 'password' => '', 'charset' => 'utf8mb4', 'collation' => 'utf8mb4_unicode_ci']);
$capsule->setAsGlobal();
$db = $capsule->getConnection();
$schema = $db->getSchemaBuilder();

// Tabelas do core (só as colunas que as migrations do Canela referenciam).
$stubs = [
    'users' => 'id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, username VARCHAR(100), email VARCHAR(150), avatar_url VARCHAR(100) NULL',
    'discussions' => 'id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, title VARCHAR(200), comment_count INT, participant_count INT',
    'posts' => 'id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, discussion_id INT UNSIGNED, content MEDIUMTEXT',
    'tags' => 'id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100)',
    'groups' => 'id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name_singular VARCHAR(100)',
    'group_permission' => 'group_id INT UNSIGNED, permission VARCHAR(100)',
    'settings' => '`key` VARCHAR(100) PRIMARY KEY, `value` MEDIUMTEXT NULL',
    'discussion_user' => 'discussion_id INT UNSIGNED, user_id INT UNSIGNED',
    'dialogs' => 'id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, title VARCHAR(100) NULL',
    'dialog_user' => 'dialog_id INT UNSIGNED, user_id INT UNSIGNED',
];
foreach ($stubs as $t => $cols) {
    $db->statement("CREATE TABLE IF NOT EXISTS `$t` ($cols) ENGINE=InnoDB");
}
$core = array_keys($stubs);

$arquivos = glob($raiz . '/migrations/*.php');
sort($arquivos);
$falhas = [];
foreach ($arquivos as $arq) {
    try {
        $m = require $arq;
        if (is_array($m) && isset($m['up'])) {
            $m['up']($schema);
        }
    } catch (Throwable $e) {
        $falhas[basename($arq)] = substr($e->getMessage(), 0, 160);
    }
}

$q = fn (string $sql, array $b = []) => $db->select($sql, $b);
$tabelas = [];
foreach ($q("SELECT table_name n FROM information_schema.tables WHERE table_schema='canela' ORDER BY 1") as $t) {
    $n = $t->n;
    $cols = [];
    foreach ($q("SELECT column_name c, column_type t, is_nullable nl, column_default d, column_key k, extra e
                 FROM information_schema.columns WHERE table_schema='canela' AND table_name=? ORDER BY ordinal_position", [$n]) as $c) {
        $cols[] = ['nome' => $c->c, 'tipo' => $c->t, 'nulo' => $c->nl === 'YES', 'padrao' => $c->d, 'chave' => $c->k, 'extra' => $c->e];
    }
    $fks = [];
    foreach ($q("SELECT column_name c, referenced_table_name rt, referenced_column_name rc
                 FROM information_schema.key_column_usage WHERE table_schema='canela' AND table_name=? AND referenced_table_name IS NOT NULL", [$n]) as $f) {
        $fks[] = ['coluna' => $f->c, 'tabela' => $f->rt, 'ref' => $f->rc];
    }
    $tabelas[$n] = ['core' => in_array($n, $core, true), 'colunas' => $cols, 'fks' => $fks];
}
file_put_contents(__DIR__ . '/schema.json', json_encode(['tabelas' => $tabelas, 'falhas' => $falhas], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
echo count($tabelas) . " tabelas; falhas: " . count($falhas) . "\n";
foreach ($falhas as $a => $m) {
    echo "$a: $m\n";
}
