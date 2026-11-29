<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Experience;
use App\Models\Profile;
use App\Models\Project;
use App\Models\Skill;
use App\Models\SoftSkill;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ContentSeeder extends Seeder
{
    private const ICONS = 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.18.0/icons';

    private array $summary = [];

    public function run(): void
    {
        DB::transaction(function (): void {
            $this->seedProfile();
            $this->seedSkills();
            $this->seedExperiences();
            $this->seedProjects();
            $this->seedSoftSkills();
        });

        foreach ($this->summary as $label => $counts) {
            $this->command?->info(sprintf('%s: %d criado(s), %d mantido(s)', $label, $counts['created'], $counts['kept']));
        }
    }

    private function seedProfile(): void
    {
        $bio = $this->paragraphs([
            'Engenheiro de software backend com mais de 4 anos em APIs e serviços (6 em desenvolvimento de software), em Go, Java e PHP.',
            'Resultados: latência de uma API de 7 segundos para 8 milissegundos, Pix em lote de horas para segundos e ingestão de mais de 60 mil opções financeiras de horas para menos de 5 minutos.',
        ]);

        $profile = Profile::query()->first();

        if (! $profile) {
            Profile::query()->create([
                'name' => 'Ciro Dourado de Oliveira',
                'headline' => 'Engenheiro de Software',
                'bio' => $bio,
                'github_url' => 'https://github.com/cirodourado',
                'linkedin_url' => 'https://linkedin.com/in/cirodourado',
            ]);

            $this->track('Perfil', true);

            return;
        }

        $emptyBio = trim(strip_tags((string) $profile->bio)) === '';

        if ($emptyBio) {
            $profile->update(['bio' => $bio]);
        }

        $this->track('Bio do perfil', $emptyBio);
    }

    private function seedSkills(): void
    {
        foreach ($this->categories() as $order => $data) {
            $category = Category::query()->firstOrCreate(
                ['slug' => $data['slug']],
                ['name' => $data['name'], 'order' => $order + 1],
            );

            $this->track('Categorias', $category->wasRecentlyCreated);

            foreach ($data['skills'] as $skill) {
                $record = Skill::query()->firstOrCreate(
                    ['slug' => $skill['slug']],
                    [
                        'skill_category_id' => $category->id,
                        'name' => $skill['name'],
                        'icon_url' => $skill['icon'] ? self::ICONS.'/'.$skill['icon'].'.svg' : null,
                        'proficiency_level' => $skill['level'],
                        'is_highlight' => $skill['highlight'],
                    ],
                );

                $this->track('Skills', $record->wasRecentlyCreated);
            }
        }
    }

    private function seedExperiences(): void
    {
        foreach ($this->experiences() as $data) {
            $body = count($data['bullets']) > 1 ? $this->bullets($data['bullets']) : $this->paragraphs($data['bullets']);

            $experience = Experience::query()->firstOrCreate(
                ['company_name' => $data['company']],
                [
                    'role' => $data['role'],
                    'description' => '<p><em>'.e($data['context']).'</em></p>'.$body,
                    'results' => $data['results'] ?: null,
                    'start_date' => $data['start'],
                    'end_date' => $data['end'],
                    'is_current' => $data['end'] === null,
                ],
            );

            $this->track('Experiências', $experience->wasRecentlyCreated);
        }
    }

    private function seedProjects(): void
    {
        foreach ($this->projects() as $data) {
            $project = Project::query()->firstOrCreate(
                ['slug' => $data['slug']],
                [
                    'title' => $data['title'],
                    'short_description' => $data['summary'],
                    'content' => $this->paragraphs([$data['intro']]).$this->bullets($data['bullets']),
                    'repository_url' => $data['repository'],
                    'live_url' => $data['live'],
                    'started_at' => $data['start'],
                    'finished_at' => $data['end'],
                    'is_featured' => $data['featured'],
                ],
            );

            if ($project->wasRecentlyCreated) {
                $project->skills()->sync(Skill::query()->whereIn('slug', $data['skills'])->pluck('id'));
            }

            $this->track('Projetos', $project->wasRecentlyCreated);
        }
    }

    private function seedSoftSkills(): void
    {
        foreach ($this->softSkills() as $order => $data) {
            $softSkill = SoftSkill::query()->firstOrCreate(
                ['title' => $data['title']],
                ['icon' => $data['icon'], 'description' => $data['description'], 'order' => $order + 1],
            );

            $this->track('Soft skills', $softSkill->wasRecentlyCreated);
        }
    }

    private function categories(): array
    {
        return [
            [
                'name' => 'Linguagens',
                'slug' => 'linguagens',
                'skills' => [
                    $this->skill('Go', 'go', 5, true, 'go/go-original'),
                    $this->skill('Java', 'java', 5, true, 'java/java-original'),
                    $this->skill('PHP', 'php', 5, true, 'php/php-original'),
                    $this->skill('TypeScript', 'typescript', 4, false, 'typescript/typescript-original'),
                    $this->skill('SQL', 'sql', 4),
                    $this->skill('Python', 'python', 3, false, 'python/python-original'),
                    $this->skill('Bash', 'bash', 3),
                ],
            ],
            [
                'name' => 'Backend',
                'slug' => 'backend',
                'skills' => [
                    $this->skill('Spring Boot', 'spring-boot', 5, true, 'spring/spring-original'),
                    $this->skill('Laravel', 'laravel', 5, true, 'laravel/laravel-original'),
                    $this->skill('Echo', 'echo', 4),
                    $this->skill('Gin', 'gin', 4),
                    $this->skill('chi', 'chi', 4),
                    $this->skill('GORM', 'gorm', 4),
                    $this->skill('Spring Modulith', 'spring-modulith', 4, false, 'spring/spring-original'),
                    $this->skill('Node.js', 'nodejs', 3, false, 'nodejs/nodejs-original'),
                    $this->skill('pgx', 'pgx', 3),
                ],
            ],
            [
                'name' => 'Front-end',
                'slug' => 'frontend',
                'skills' => [
                    $this->skill('React', 'react', 3, false, 'react/react-original'),
                    $this->skill('Next.js', 'nextjs', 3, false, 'nextjs/nextjs-original'),
                    $this->skill('Vue.js', 'vuejs', 3, false, 'vuejs/vuejs-original'),
                    $this->skill('Angular', 'angular', 3, false, 'angular/angular-original'),
                ],
            ],
            [
                'name' => 'Bancos de dados',
                'slug' => 'dados',
                'skills' => [
                    $this->skill('PostgreSQL', 'postgresql', 5, true, 'postgresql/postgresql-original'),
                    $this->skill('Redis', 'redis', 5, true, 'redis/redis-original'),
                    $this->skill('MySQL', 'mysql', 4, false, 'mysql/mysql-original'),
                    $this->skill('MongoDB', 'mongodb', 4, false, 'mongodb/mongodb-original'),
                ],
            ],
            [
                'name' => 'Mensageria e filas',
                'slug' => 'mensageria',
                'skills' => [
                    $this->skill('GCP Pub/Sub', 'gcp-pubsub', 5, true, 'googlecloud/googlecloud-original'),
                    $this->skill('Asynq', 'asynq', 4),
                    $this->skill('Cloud Tasks', 'cloud-tasks', 3, false, 'googlecloud/googlecloud-original'),
                    $this->skill('Laravel Queue', 'laravel-queue', 3, false, 'laravel/laravel-original'),
                ],
            ],
            [
                'name' => 'Nuvem e contêineres',
                'slug' => 'nuvem',
                'skills' => [
                    $this->skill('Docker', 'docker', 5, true, 'docker/docker-original'),
                    $this->skill('Kubernetes', 'kubernetes', 5, true, 'kubernetes/kubernetes-original'),
                    $this->skill('Oracle Cloud', 'oracle-cloud', 4),
                    $this->skill('Google Cloud', 'google-cloud', 4, false, 'googlecloud/googlecloud-original'),
                    $this->skill('AWS', 'aws', 3, false, 'amazonwebservices/amazonwebservices-plain'),
                    $this->skill('Helmfile', 'helmfile', 3),
                ],
            ],
            [
                'name' => 'Testes e qualidade',
                'slug' => 'testes',
                'skills' => [
                    $this->skill('JUnit 5', 'junit', 4, false, 'junit/junit-original'),
                    $this->skill('Testify', 'testify', 4),
                    $this->skill('Pest', 'pest', 4),
                    $this->skill('Mockito', 'mockito', 3),
                    $this->skill('Testcontainers', 'testcontainers', 3),
                    $this->skill('OpenAPI', 'openapi', 3, false, 'openapi/openapi-original'),
                ],
            ],
            [
                'name' => 'CI/CD e observabilidade',
                'slug' => 'ci-cd',
                'skills' => [
                    $this->skill('GitHub Actions', 'github-actions', 4, false, 'githubactions/githubactions-original'),
                    $this->skill('GitLab CI', 'gitlab-ci', 4, false, 'gitlab/gitlab-original'),
                    $this->skill('Git', 'git', 4, false, 'git/git-original'),
                    $this->skill('Jenkins', 'jenkins', 3, false, 'jenkins/jenkins-original'),
                    $this->skill('New Relic', 'new-relic', 3),
                    $this->skill('Sentry', 'sentry', 3),
                ],
            ],
            [
                'name' => 'IA no desenvolvimento',
                'slug' => 'ia',
                'skills' => [
                    $this->skill('Claude Code', 'claude-code', 4, false, 'claudecode/claudecode-original'),
                ],
            ],
        ];
    }

    private function experiences(): array
    {
        return [
            [
                'company' => 'Citiesoft',
                'role' => 'Desenvolvedor Backend',
                'context' => 'São Luís · Tempo integral',
                'start' => '2026-06-26',
                'end' => null,
                'bullets' => [
                    'APIs REST em Java e Spring Boot para a plataforma de benefícios sociais de uma prefeitura (arquitetura hexagonal): relatórios com views materializadas, trilha de auditoria append-only com triggers em PL/pgSQL e microsserviço de validação biométrica com dois provedores atrás de um contrato único.',
                    'Integração entre serviços com OpenFeign e OAuth2 client_credentials no Keycloak; mais de 400 testes automatizados, entregues por pull requests revisados e validados no pipeline do time (Jenkins e Sonar).',
                ],
                'results' => [
                    'Mais de 400 testes automatizados, entregues por pull requests revisados e validados no pipeline do time',
                ],
            ],
            [
                'company' => 'Compensei',
                'role' => 'Desenvolvedor Full Stack',
                'context' => 'Remoto · Freelance, projeto paralelo',
                'start' => '2026-04-01',
                'end' => null,
                'bullets' => [
                    'Arquiteto e principal desenvolvedor da Core API de um SaaS de inventário de gases de efeito estufa (Java 25, Spring Boot 4 e Spring Modulith): monólito modular de 18 módulos integrados por eventos de domínio, com PostgreSQL e Redis (cache com invalidação por evento, operação fail-open e rate limiting).',
                    'Diagnóstico de causa raiz de uma falha de concorrência: cerca de 100 cálculos assíncronos disparados de uma vez em virtual threads esgotavam o pool de conexões (HikariCP) e perdiam resultados; correção com limite de concorrência no executor e ajuste do pool, enfileirando o excedente.',
                    'Responsável pela infraestrutura na Oracle Cloud (OCI), da rede à produção: VCN com sub-redes pública e privada, security lists e NSG, instância ARM com a aplicação em contêineres (Docker multi-stage, Coolify e TLS automático), PostgreSQL com backup diário para o Object Storage e guia de implantação documentado.',
                    'Mais de 500 testes automatizados (JUnit 5, Mockito e Spring Modulith Scenario) e desenvolvimento assistido por IA (Claude Code) em todo o ciclo: especificação, implementação, testes, documentação e revisão.',
                ],
                'results' => [
                    'Monólito modular de 18 módulos integrados por eventos de domínio',
                    'Infraestrutura na Oracle Cloud (OCI), da rede à produção, com guia de implantação documentado',
                    'Mais de 500 testes automatizados (JUnit 5, Mockito e Spring Modulith Scenario)',
                ],
            ],
            [
                'company' => 'OneBit',
                'role' => 'Desenvolvedor Backend',
                'context' => 'São Luís',
                'start' => '2025-02-24',
                'end' => '2026-02-09',
                'bullets' => [
                    'Go (Echo, PostgreSQL) no microsserviço de pagamentos de uma plataforma internacional de assinaturas (Stripe e Adyen), implantado em Kubernetes, em time remoto 100% em inglês: meios de pagamento por ID externo, troca automática do cartão padrão e services com interfaces e injeção de dependência.',
                    'Mais de 130 casos de teste no mesmo serviço (Testify com mocks), incluindo reembolsos e o comportamento do pagamento sob timeout do gateway; documentação OpenAPI da API e dos webhooks gerada no pipeline de build; instrumentação dos acessos ao banco no New Relic (APM).',
                    'Evolução do monólito PHP legado da plataforma (Mezzio/Laminas sobre MongoDB), em decomposição para microsserviços em Go e Node.js: publicação de eventos no GCP Pub/Sub, consumidores em Node.js (TypeScript) e Redis como intermediário entre o monólito e o Pub/Sub, tirando a chamada ao Google Cloud do caminho síncrono e reduzindo a latência da API de 7 segundos para 8 milissegundos.',
                    'Microsserviço em PHP 8.3 para Pix em lote com fila própria em MySQL: workers concorrentes sob Supervisor reservando itens por lock otimista, tabela de falhas e webhooks do Banco do Brasil, reduzindo o tempo operacional do cliente de horas para segundos.',
                    'Liderança técnica do Entrego, ERP em Java 25 e Spring Boot: decisões de arquitetura, escopo com o cliente, code review e integração dos pull requests de um time de 3 desenvolvedores e orientação do júnior.',
                    'Implantação de Git, Docker e CI/CD (GitHub Actions e GitLab CI) no lugar do deploy manual por FTP; pipeline com OCR e IA que divide, processa e remonta PDFs de mais de 800 páginas com jobs e eventos; API de armazenamento de arquivos que reduziu o uso de disco do servidor de 97% para níveis saudáveis.',
                ],
                'results' => [
                    'Latência da API reduzida de 7 segundos para 8 milissegundos',
                    'Pix em lote: tempo operacional do cliente de horas para segundos',
                    'Uso de disco do servidor reduzido de 97% para níveis saudáveis',
                    'Mais de 130 casos de teste no microsserviço de pagamentos',
                    'Git, Docker e CI/CD no lugar do deploy manual por FTP',
                ],
            ],
            [
                'company' => 'DeuGain',
                'role' => 'Desenvolvedor Full Stack',
                'context' => 'Remoto',
                'start' => '2024-06-01',
                'end' => '2025-02-01',
                'bullets' => [
                    'Integração com a API da Tastytrade: cliente em Java e Spring Boot que paralelizou com CompletableFuture a ingestão de mais de 60 mil opções, de horas para menos de 5 minutos, e scripts em Python com conexão WebSocket; evolução da plataforma em Laravel e Vue.js.',
                ],
                'results' => [
                    'Ingestão de mais de 60 mil opções de horas para menos de 5 minutos',
                ],
            ],
            [
                'company' => 'CodeCrafts',
                'role' => 'Cofundador e Desenvolvedor Full Stack',
                'context' => 'Remoto · Negócio paralelo',
                'start' => '2023-01-01',
                'end' => '2025-02-01',
                'bullets' => [
                    'Cofundação de agência de software, da concepção à entrega dos produtos: o Gestcon, plataforma SaaS em Laravel de gestão de contratos públicos, e a API em Laravel de um ERP mobile para a Meta Indústria.',
                ],
                'results' => [
                    'Gestcon, plataforma SaaS em Laravel de gestão de contratos públicos',
                    'API em Laravel de um ERP mobile para a Meta Indústria',
                ],
            ],
            [
                'company' => 'Maximize',
                'role' => 'Desenvolvedor Backend',
                'context' => 'São Luís',
                'start' => '2022-04-01',
                'end' => '2024-05-01',
                'bullets' => [
                    'Arquitetura backend de um módulo de simulação econômica (Enova Energia Solar) e de um ERP sob medida (Canopus): APIs em Laravel, integração com o Asaas e Docker em fluxos de CI/CD.',
                ],
                'results' => [],
            ],
            [
                'company' => 'IEL - FIEMA',
                'role' => 'Estagiário de Desenvolvimento de Software',
                'context' => 'São Luís',
                'start' => '2021-09-01',
                'end' => '2022-04-01',
                'bullets' => [
                    'Responsável único por um sistema de gestão acadêmica para o programa Jovem Aprendiz, do levantamento de requisitos à implementação em Laravel (PHP) e Vue.js.',
                ],
                'results' => [],
            ],
            [
                'company' => '4Bytes',
                'role' => 'Desenvolvedor WordPress',
                'context' => 'Remoto',
                'start' => '2020-03-01',
                'end' => '2021-02-01',
                'bullets' => [
                    'Desenvolvimento de sites e e-commerce com WordPress e WooCommerce, com duas promoções.',
                ],
                'results' => [],
            ],
        ];
    }

    private function projects(): array
    {
        return [
            [
                'title' => 'Portfólio pessoal',
                'slug' => 'portfolio',
                'summary' => 'API em Go, worker de notificações em Asynq sobre Redis, CMS em Laravel 12 e frontend em Next.js, com PostgreSQL e Docker Compose.',
                'intro' => 'O sistema por trás deste site: uma aplicação distribuída com arquitetura de headless CMS, em que o gerenciamento de conteúdo fica separado da entrega dos dados e da interface.',
                'bullets' => [
                    'API em Go (chi, GORM) que serve os dados consumidos pelo frontend, com rate limiting em Redis.',
                    'Worker em Asynq sobre Redis, com retentativas, para as notificações do formulário de contato (Discord e Telegram).',
                    'CMS em Laravel 12 com Filament 5 para o painel administrativo.',
                    'Frontend em Next.js com renderização no servidor.',
                    'PostgreSQL, Docker Compose, Caddy como proxy reverso e deploy por GitHub Actions.',
                ],
                'repository' => 'https://github.com/ciroDourado/Portfolio',
                'live' => 'https://portfolio.cirodourado.cloud',
                'start' => '2026-01-01',
                'end' => '2026-04-01',
                'featured' => true,
                'skills' => ['go', 'chi', 'gorm', 'asynq', 'redis', 'laravel', 'nextjs', 'postgresql', 'docker'],
            ],
            [
                'title' => 'Meven',
                'slug' => 'meven',
                'summary' => 'Backend em Laravel 12 e MySQL de um e-commerce multi-loja: otimização de consultas com medição, filas com retentativas e mais de 1.400 testes em Pest.',
                'intro' => 'Trabalho freelance para a VoidSeek, como desenvolvedor backend do Meven, um e-commerce multi-loja.',
                'bullets' => [
                    'Backend em Laravel 12 e MySQL.',
                    'Otimização de consultas com medição: índices compostos e resumo de pedidos de cinco consultas para duas.',
                    'Filas com retentativas e registro de falhas.',
                    'Mais de 1.400 testes em Pest e integração contínua no GitHub Actions.',
                ],
                'repository' => null,
                'live' => null,
                'start' => '2026-09-01',
                'end' => null,
                'featured' => false,
                'skills' => ['laravel', 'mysql', 'pest', 'github-actions'],
            ],
            [
                'title' => '2º Hackathon CREA-MA',
                'slug' => 'hackathon-crea-ma',
                'summary' => 'Backend, em 34 horas, de um protótipo de pré-análise de documentos técnicos: microsserviços em Go, OCR com Tesseract e extração de dados por LLM.',
                'intro' => 'Projeto em equipe no 2º Hackathon CREA-MA, em São Luís, no qual atuei como desenvolvedor backend.',
                'bullets' => [
                    'Backend, em 34 horas, de um protótipo de pré-análise de documentos técnicos.',
                    'Microsserviços em Go: API em Gin com GORM e MySQL e worker com fila no Redis.',
                    'OCR com Tesseract e extração de dados por LLM.',
                ],
                'repository' => null,
                'live' => null,
                'start' => '2026-03-01',
                'end' => '2026-03-01',
                'featured' => false,
                'skills' => ['go', 'gin', 'gorm', 'mysql', 'redis'],
            ],
        ];
    }

    private function softSkills(): array
    {
        return [
            [
                'title' => 'Inglês profissional',
                'icon' => 'FaGlobeAmericas',
                'description' => 'Inglês em nível profissional de trabalho (B2) e espanhol (B1). Na OneBit, atuei em um time remoto 100% em inglês.',
            ],
            [
                'title' => 'Liderança técnica',
                'icon' => 'FaUsers',
                'description' => 'Liderança técnica do Entrego, ERP em Java 25 e Spring Boot: decisões de arquitetura, escopo com o cliente, code review de um time de 3 desenvolvedores e orientação do júnior.',
            ],
            [
                'title' => 'Empreendedorismo',
                'icon' => 'FaRocket',
                'description' => 'Cofundador da CodeCrafts, agência de software, da concepção à entrega dos produtos.',
            ],
        ];
    }

    private function skill(string $name, string $slug, int $level, bool $highlight = false, ?string $icon = null): array
    {
        return ['name' => $name, 'slug' => $slug, 'level' => $level, 'highlight' => $highlight, 'icon' => $icon];
    }

    private function paragraphs(array $lines): string
    {
        return implode('', array_map(fn (string $line): string => '<p>'.e($line).'</p>', $lines));
    }

    private function bullets(array $items): string
    {
        return '<ul>'.implode('', array_map(fn (string $item): string => '<li><p>'.e($item).'</p></li>', $items)).'</ul>';
    }

    private function track(string $label, bool $created): void
    {
        $this->summary[$label] ??= ['created' => 0, 'kept' => 0];
        $this->summary[$label][$created ? 'created' : 'kept']++;
    }
}
