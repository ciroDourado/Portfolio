package models

import "time"

type Course struct {
	ID              uint       `gorm:"primaryKey" json:"-"`
	UUID            string     `json:"id"`
	Title           string     `json:"title"`
	Issuer          string     `json:"issuer"`
	Description     *string    `json:"description"`
	WorkloadMinutes *int       `json:"workload_minutes"`
	CompletedAt     *time.Time `json:"completed_at"`
	CredentialID    *string    `json:"credential_id"`
	CredentialURL   *string    `json:"credential_url"`
	CertificateURL  *string    `json:"certificate_url"`
}

func (Course) TableName() string {
	return "courses"
}
