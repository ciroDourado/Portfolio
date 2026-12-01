<?php

namespace Database\Seeders;

use App\Enums\LanguageLevel;
use App\Models\Category;
use App\Models\Education;
use App\Models\Experience;
use App\Models\Language;
use App\Models\Profile;
use App\Models\Project;
use App\Models\Skill;
use App\Models\SoftSkill;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ContentSeeder extends Seeder
{
    private const ICONS = 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.18.0/icons';

    private const LOCATION = 'São Luís, MA';

    private const PREVIOUS_PORTFOLIO = [
        'summary' => 'API em Go, worker de notificações em Asynq sobre Redis, CMS em Laravel 12 e frontend em Next.js, com PostgreSQL e Docker Compose.',
        'bullets' => [
            'API em Go (chi, GORM) que serve os dados consumidos pelo frontend, com rate limiting em Redis.',
            'Worker em Asynq sobre Redis, com retentativas, para as notificações do formulário de contato (Discord e Telegram).',
            'CMS em Laravel 12 com Filament 5 para o painel administrativo.',
            'Frontend em Next.js com renderização no servidor.',
            'PostgreSQL, Docker Compose, Caddy como proxy reverso e deploy por GitHub Actions.',
        ],
        'skills' => ['go', 'chi', 'gorm', 'asynq', 'redis', 'laravel', 'nextjs', 'postgresql', 'docker'],
    ];

    private const PREVIOUS_ENGLISH_SOFT_SKILL = [
        'title' => 'Inglês profissional',
        'description' => 'Inglês em nível profissional de trabalho (B2) e espanhol (B1). Na OneBit, atuei em um time remoto 100% em inglês.',
    ];

    private const PREVIOUS_MEVEN = [
        'summary' => 'Backend em Laravel 12 e MySQL de um e-commerce multi-loja: otimização de consultas com medição, filas com retentativas e mais de 1.400 testes em Pest.',
        'intro' => 'Trabalho freelance para a VoidSeek, como desenvolvedor backend do Meven, um e-commerce multi-loja.',
    ];

    private const PREVIOUS_ACADEMIC_SITE = [
        'title' => 'Site Cassia Raquel',
        'slug' => 'site-cassia-raquel',
        'intro' => 'Site de uma página que apresenta o serviço de normalização de trabalhos acadêmicos (ABNT) da Cassia Raquel e leva o visitante ao pedido de orçamento.',
    ];

    private array $summary = [];

    private array $revisions = [];

    public function run(): void
    {
        DB::transaction(function (): void {
            $this->reviseSkills();
            $this->reviseSoftSkills();
            $this->reviseAcademicSite();
            $this->seedProfile();
            $this->seedSkills();
            $this->seedExperiences();
            $this->seedEducation();
            $this->seedLanguages();
            $this->seedProjects();
            $this->revisePortfolio();
            $this->reviseHackathon();
            $this->reviseMeven();
            $this->seedSoftSkills();
        });

        foreach ($this->summary as $label => $counts) {
            $this->command?->info(sprintf('%s: %d criado(s), %d mantido(s)', $label, $counts['created'], $counts['kept']));
        }

        foreach ($this->revisions as [$label, $applied]) {
            if ($applied) {
                $this->command?->info('Revisão aplicada: '.$label);

                continue;
            }

            $this->command?->warn('Revisão não aplicada, registro alterado no painel: '.$label);
        }
    }

    private function reviseSkills(): void
    {
        $this->revise(
            'skill Kubernetes, de nível 5 com destaque para nível 2 sem destaque',
            Skill::query()->where('slug', 'kubernetes')->first(),
            ['proficiency_level' => 5, 'is_highlight' => true],
            ['proficiency_level' => 2, 'is_highlight' => false],
        );

        $this->revise(
            'skill Helmfile, de nível 3 para nível 2',
            Skill::query()->where('slug', 'helmfile')->first(),
            ['proficiency_level' => 3],
            ['proficiency_level' => 2],
        );

        if (Skill::query()->where('slug', 'aws-s3')->doesntExist()) {
            $this->revise(
                'skill AWS renomeada para AWS S3',
                Skill::query()->where('slug', 'aws')->first(),
                ['name' => 'AWS', 'slug' => 'aws'],
                ['name' => 'AWS S3', 'slug' => 'aws-s3'],
            );
        }
    }

    private function reviseSoftSkills(): void
    {
        $current = collect($this->softSkills())->firstWhere('replaces', self::PREVIOUS_ENGLISH_SOFT_SKILL['title']);

        if (SoftSkill::query()->where('title', $current['title'])->exists()) {
            return;
        }

        $this->revise(
            'soft skill "'.self::PREVIOUS_ENGLISH_SOFT_SKILL['title'].'" reescrita como "'.$current['title'].'"',
            SoftSkill::query()->where('title', self::PREVIOUS_ENGLISH_SOFT_SKILL['title'])->first(),
            self::PREVIOUS_ENGLISH_SOFT_SKILL,
            ['title' => $current['title'], 'description' => $current['description']],
        );
    }

    private function revisePortfolio(): void
    {
        $project = Project::query()->where('slug', 'portfolio')->first();

        if (! $project) {
            return;
        }

        $current = collect($this->projects())->firstWhere('slug', 'portfolio');
        $previous = self::PREVIOUS_PORTFOLIO;

        $this->revise(
            'projeto Portfólio, resumo com a Magalu Cloud',
            $project,
            ['short_description' => $previous['summary']],
            ['short_description' => $current['summary']],
        );

        $this->revise(
            'projeto Portfólio, texto com a Magalu Cloud',
            $project,
            ['content' => $this->projectContent($current['intro'], $previous['bullets'])],
            ['content' => $this->projectContent($current['intro'], $current['bullets'])],
        );

        $attached = $project->skills()->pluck('skills.slug')->sort()->values()->all();

        if ($attached === collect($current['skills'])->sort()->values()->all()) {
            return;
        }

        $applies = $attached === collect($previous['skills'])->sort()->values()->all();

        if ($applies) {
            $project->skills()->sync(Skill::query()->whereIn('slug', $current['skills'])->pluck('id'));
        }

        $this->revisions[] = ['projeto Portfólio, tag Magalu Cloud', $applies];
    }

    private function reviseHackathon(): void
    {
        $current = collect($this->projects())->firstWhere('slug', 'hackathon-crea-ma');

        $this->revise(
            'projeto 2º Hackathon CREA-MA, link do repositório',
            Project::query()->where('slug', 'hackathon-crea-ma')->first(),
            ['repository_url' => null],
            ['repository_url' => $current['repository']],
        );
    }

    private function reviseMeven(): void
    {
        $project = Project::query()->where('slug', 'meven')->first();
        $current = collect($this->projects())->firstWhere('slug', 'meven');
        $previous = self::PREVIOUS_MEVEN;

        $this->revise(
            'projeto Meven, resumo como participação',
            $project,
            ['short_description' => $previous['summary']],
            ['short_description' => $current['summary']],
        );

        $this->revise(
            'projeto Meven, texto como participação',
            $project,
            ['content' => $this->projectContent($previous['intro'], $current['bullets'])],
            ['content' => $this->projectContent($current['intro'], $current['bullets'])],
        );
    }

    private function reviseAcademicSite(): void
    {
        $previous = self::PREVIOUS_ACADEMIC_SITE;
        $current = collect($this->projects())->firstWhere('replaces', $previous['slug']);

        if (Project::query()->where('slug', $current['slug'])->doesntExist()) {
            $this->revise(
                'projeto do site de normalização acadêmica, título, endereço e texto sem nome próprio',
                Project::query()->where('slug', $previous['slug'])->first(),
                [
                    'title' => $previous['title'],
                    'slug' => $previous['slug'],
                    'content' => $this->projectContent($previous['intro'], $current['bullets']),
                ],
                [
                    'title' => $current['title'],
                    'slug' => $current['slug'],
                    'content' => $this->projectContent($current['intro'], $current['bullets']),
                ],
            );
        }

        $this->revise(
            'projeto do site de normalização acadêmica, link do repositório',
            Project::query()->where('slug', $current['slug'])->first(),
            ['repository_url' => null],
            ['repository_url' => $current['repository']],
        );
    }

    private function revise(string $label, ?Model $record, array $previous, array $current): void
    {
        if (! $record || $this->holds($record, $current)) {
            return;
        }

        $applies = $this->holds($record, $previous);

        if ($applies) {
            $record->update($current);
        }

        $this->revisions[] = [$label, $applies];
    }

    private function holds(Model $record, array $values): bool
    {
        foreach ($values as $attribute => $value) {
            if ($record->getAttribute($attribute) !== $value) {
                return false;
            }
        }

        return true;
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
                'location' => self::LOCATION,
                'bio' => $bio,
                'github_url' => 'https://github.com/cirodourado',
                'linkedin_url' => 'https://linkedin.com/in/cirodourado',
            ]);

            $this->track('Perfil', true);

            return;
        }

        $updates = [];

        if (trim(strip_tags((string) $profile->bio)) === '') {
            $updates['bio'] = $bio;
        }

        if (blank($profile->location)) {
            $updates['location'] = self::LOCATION;
        }

        if ($updates !== []) {
            $profile->update($updates);
        }

        $this->track('Bio do perfil', isset($updates['bio']));
        $this->track('Local do perfil', isset($updates['location']));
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
                if ($skill['replaces'] && Skill::query()->where('slug', $skill['replaces'])->exists()) {
                    $this->track('Skills', false);

                    continue;
                }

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

    private function seedEducation(): void
    {
        foreach ($this->education() as $data) {
            $education = Education::query()->firstOrCreate(
                ['institution' => $data['institution'], 'course' => $data['course']],
                [
                    'description' => $data['description'],
                    'start_date' => $data['start'],
                    'end_date' => $data['end'],
                    'is_current' => $data['current'],
                ],
            );

            $this->track('Formação', $education->wasRecentlyCreated);
        }
    }

    private function seedLanguages(): void
    {
        foreach ($this->languages() as $order => $data) {
            $language = Language::query()->firstOrCreate(
                ['name' => $data['name']],
                ['level' => $data['level'], 'description' => $data['description'], 'order' => $order + 1],
            );

            $this->track('Idiomas', $language->wasRecentlyCreated);
        }
    }

    private function seedProjects(): void
    {
        foreach ($this->projects() as $data) {
            $replaces = $data['replaces'] ?? null;

            if ($replaces && Project::query()->where('slug', $replaces)->exists()) {
                $this->track('Projetos', false);

                continue;
            }

            $project = Project::query()->firstOrCreate(
                ['slug' => $data['slug']],
                [
                    'title' => $data['title'],
                    'short_description' => $data['summary'],
                    'content' => $this->projectContent($data['intro'], $data['bullets']),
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
            if (isset($data['replaces']) && SoftSkill::query()->where('title', $data['replaces'])->exists()) {
                $this->track('Soft skills', false);

                continue;
            }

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
                    $this->skill('Oracle Cloud', 'oracle-cloud', 4),
                    $this->skill('Google Cloud', 'google-cloud', 4, false, 'googlecloud/googlecloud-original'),
                    $this->skill('Magalu Cloud', 'magalu-cloud', 3),
                    $this->skill('AWS S3', 'aws-s3', 3, false, 'amazonwebservices/amazonwebservices-plain', 'aws'),
                    $this->skill('Kubernetes', 'kubernetes', 2, false, 'kubernetes/kubernetes-original'),
                    $this->skill('Helmfile', 'helmfile', 2),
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
                'summary' => 'API em Go, worker de notificações em Asynq sobre Redis, CMS em Laravel 12 e frontend em Next.js, com PostgreSQL e Docker Compose, em produção na Magalu Cloud.',
                'intro' => 'O sistema por trás deste site: uma aplicação distribuída com arquitetura de headless CMS, em que o gerenciamento de conteúdo fica separado da entrega dos dados e da interface.',
                'bullets' => [
                    'API em Go (chi, GORM) que serve os dados consumidos pelo frontend, com rate limiting em Redis.',
                    'Worker em Asynq sobre Redis, com retentativas, para as notificações do formulário de contato (Discord e Telegram).',
                    'CMS em Laravel 12 com Filament 5 para o painel administrativo.',
                    'Frontend em Next.js com renderização no servidor.',
                    'PostgreSQL, Docker Compose e Caddy como proxy reverso com TLS.',
                    'Em produção na Magalu Cloud (MGC): VM com os serviços em contêineres, arquivos de mídia no Object Storage (compatível com S3) e deploy por GitHub Actions, que publica as imagens no GHCR e atualiza a VM por SSH.',
                ],
                'repository' => 'https://github.com/ciroDourado/Portfolio',
                'live' => 'https://portfolio.cirodourado.cloud',
                'start' => '2026-01-01',
                'end' => '2026-04-01',
                'featured' => true,
                'skills' => ['go', 'chi', 'gorm', 'asynq', 'redis', 'laravel', 'nextjs', 'postgresql', 'docker', 'magalu-cloud'],
            ],
            [
                'title' => 'Meven',
                'slug' => 'meven',
                'summary' => 'Participação como desenvolvedor backend freelance no Meven, e-commerce multi-loja da VoidSeek: otimização de consultas com medição, filas com retentativas e mais de 1.400 testes em Pest.',
                'intro' => 'O Meven é um e-commerce multi-loja da VoidSeek. Não é um projeto de minha autoria: participei como desenvolvedor backend freelance, e o que segue é a parte em que trabalhei.',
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
                'repository' => 'https://github.com/ciroDourado/CAT-lise',
                'live' => null,
                'start' => '2026-03-01',
                'end' => '2026-03-01',
                'featured' => false,
                'skills' => ['go', 'gin', 'gorm', 'mysql', 'redis'],
            ],
            [
                'title' => 'Site de normalização acadêmica',
                'slug' => 'site-normalizacao-academica',
                'replaces' => self::PREVIOUS_ACADEMIC_SITE['slug'],
                'summary' => 'Site de uma página em HTML, CSS e JavaScript puros para um serviço de normalização de trabalhos acadêmicos (ABNT), no ar na Magalu Cloud com deploy por GitHub Actions.',
                'intro' => 'Site de uma página que apresenta um serviço de normalização de trabalhos acadêmicos (ABNT) e leva o visitante ao pedido de orçamento.',
                'bullets' => [
                    'HTML, CSS e JavaScript puros, sem framework e sem bibliotecas: uma folha de estilo, um script de pouco mais de cem linhas e ilustrações em SVG no próprio HTML.',
                    'Pedido de orçamento sem backend: o formulário monta a mensagem e abre a conversa no WhatsApp.',
                    'Sumário que se atualiza sozinho, navegação que marca a seção visível e animações desligadas para quem prefere movimento reduzido.',
                    'Link para pular ao conteúdo, foco visível, layout responsivo com container queries e folha de estilo para impressão.',
                    'No ar na mesma VM deste portfólio, na Magalu Cloud: arquivos estáticos servidos pelo Caddy com TLS e publicados por GitHub Actions com rsync via SSH.',
                ],
                'repository' => 'https://github.com/ciroDourado/NormalizacaoAcademica',
                'live' => 'https://raquel.cirodourado.cloud',
                'start' => '2026-11-01',
                'end' => '2026-11-01',
                'featured' => false,
                'skills' => ['github-actions', 'magalu-cloud'],
            ],
            [
                'title' => 'Pix em lote',
                'slug' => 'pix-em-lote',
                'summary' => 'Microsserviço em PHP 8.3, sem framework, para Pix em lote: fila própria em MySQL, workers sob Supervisor com lock otimista e integração com o Banco do Brasil.',
                'intro' => 'Microsserviço que desenvolvi na OneBit para a geração de Pix em lote de um cliente.',
                'bullets' => [
                    'PHP 8.3 sem framework, com bibliotecas internas próprias (http, validator, logger e environment) como pacotes Composer de path.',
                    'API autenticada que valida e enfileira cada solicitação e responde na hora; o processamento acontece fora da requisição.',
                    'Fila própria em MySQL: workers sob Supervisor reservam cada item por lock otimista, e o que falha fica registrado com o erro e o número de tentativas.',
                    'Integração com a API de arrecadação do Banco do Brasil e aviso do resultado ao sistema do cliente por webhook.',
                    'Docker Compose (Nginx, PHP-FPM, MySQL e Supervisor) e deploy por GitHub Actions com Composer, rsync e SSH.',
                    'Resultado: tempo operacional do cliente de horas para segundos.',
                ],
                'repository' => null,
                'live' => null,
                'start' => '2025-10-01',
                'end' => '2025-12-01',
                'featured' => false,
                'skills' => ['php', 'mysql', 'docker', 'github-actions'],
            ],
            [
                'title' => 'Gateway de biometria',
                'slug' => 'gateway-biometria',
                'summary' => 'Microsserviço em Java 25 e Spring Boot 4 que coloca três provedores de biometria facial (Serpro, unico e idwall) atrás de um contrato único, em monólito modular com Spring Modulith.',
                'intro' => 'Microsserviço de validação biométrica que projetei e escrevi do zero: recebe um CPF e uma selfie, consulta o provedor contratado e devolve um resultado normalizado, sem que quem chama saiba qual fornecedor está por trás.',
                'bullets' => [
                    'Abstração do fornecedor: uma porta e um adaptador por provedor (Serpro Datavalid, unico IDCloud e idwall), com um só ativo por vez; trocar de provedor é uma variável de ambiente.',
                    'Resultado normalizado: a semântica de cada provedor vira um conjunto único de status, um score de 0 a 1 e a prova de vida.',
                    'Arquitetura limpa em monólito modular, hexagonal por módulo (Spring Modulith): os módulos conversam por eventos com registro de publicação, e testes de arquitetura verificam as fronteiras no build.',
                    'LGPD: a selfie nunca é persistida; cada validação fica registrada sem a imagem e gera trilha de auditoria.',
                    'Provedor falso e determinístico para desenvolver e integrar antes das credenciais reais, recusado no perfil de produção.',
                    'Java 25, Spring Boot 4.1, Spring Security com JWT, Spring Data JPA, Flyway, PostgreSQL 16, OpenFeign e Testcontainers, com nove ADRs registrando as decisões.',
                    'Código fechado: foi desenvolvido em contexto profissional e o projeto foi descontinuado.',
                ],
                'repository' => null,
                'live' => null,
                'start' => '2026-10-01',
                'end' => '2026-10-01',
                'featured' => false,
                'skills' => ['java', 'spring-boot', 'spring-modulith', 'postgresql', 'testcontainers', 'docker'],
            ],
            [
                'title' => 'Meta ERP',
                'slug' => 'meta-erp',
                'summary' => 'Estudo de caso: API em Laravel 11 e app em React Native para o controle de produção de uma indústria, com roteiros, ordens de execução e apontamento de atividades. Feito sob medida, não chegou à produção.',
                'intro' => 'Estudo de caso de um sistema de controle de produção feito sob medida pela CodeCrafts, agência de que fui cofundador, para a Meta Indústria. O projeto não chegou a entrar em produção. Escrevi quase toda a API e boa parte do app móvel.',
                'bullets' => [
                    'API em Laravel 11 (PHP 8.2) e MySQL, versionada em /v1, com 17 recursos REST: produtos, peças, matérias-primas, roteiros, etapas, máquinas, estações de trabalho, ordens de execução e usuários.',
                    'Chão de fábrica: a ordem de execução segue as etapas do roteiro, e cada atividade pode ser iniciada, pausada, retomada e finalizada, com o histórico gravado em eventos.',
                    'Estados da ordem e da atividade modelados como classes próprias: aguardando execução, em execução, pausada, finalizada e cancelada.',
                    'Dois perfis de usuário, gestor e secundário (o operador), com login por Laravel Fortify e Sanctum.',
                    'Camadas separadas: validação em form requests, listagens em classes de consulta, repositórios e resources para o formato de saída.',
                    'App em React Native 0.76 com Expo 52, Expo Router, TypeScript e NativeWind, organizado por domínio e com clientes REST próprios.',
                    'Ambiente local em Docker Compose com Nginx, MySQL, phpMyAdmin e Mailpit.',
                    'Código fechado: foi um projeto para cliente.',
                ],
                'repository' => null,
                'live' => null,
                'start' => '2024-11-01',
                'end' => '2025-03-01',
                'featured' => false,
                'skills' => ['php', 'laravel', 'mysql', 'docker', 'typescript', 'react'],
            ],
        ];
    }

    private function education(): array
    {
        return [
            [
                'institution' => 'Centro Universitário UNDB',
                'course' => 'Engenharia de Software',
                'description' => 'Transferência da UEMA, com aproveitamento de créditos.',
                'start' => '2026-08-01',
                'end' => '2029-12-01',
                'current' => true,
            ],
            [
                'institution' => 'Universidade Estadual do Maranhão (UEMA)',
                'course' => 'Engenharia da Computação',
                'description' => 'Créditos aproveitados na UNDB.',
                'start' => '2020-02-01',
                'end' => '2026-08-01',
                'current' => false,
            ],
        ];
    }

    private function languages(): array
    {
        return [
            ['name' => 'Português', 'level' => LanguageLevel::Native, 'description' => null],
            ['name' => 'Inglês', 'level' => LanguageLevel::B2, 'description' => 'Nível profissional de trabalho.'],
            ['name' => 'Espanhol', 'level' => LanguageLevel::B1, 'description' => null],
        ];
    }

    private function softSkills(): array
    {
        return [
            [
                'title' => 'Trabalho remoto em inglês',
                'icon' => 'FaGlobeAmericas',
                'description' => 'Na OneBit, atuei em um time remoto 100% em inglês, no microsserviço de pagamentos de uma plataforma internacional de assinaturas.',
                'replaces' => self::PREVIOUS_ENGLISH_SOFT_SKILL['title'],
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

    private function skill(string $name, string $slug, int $level, bool $highlight = false, ?string $icon = null, ?string $replaces = null): array
    {
        return ['name' => $name, 'slug' => $slug, 'level' => $level, 'highlight' => $highlight, 'icon' => $icon, 'replaces' => $replaces];
    }

    private function projectContent(string $intro, array $bullets): string
    {
        return $this->paragraphs([$intro]).$this->bullets($bullets);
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
