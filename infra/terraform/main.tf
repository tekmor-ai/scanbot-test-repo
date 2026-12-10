provider "aws" {
  region     = "ap-south-1"
  access_key = "AKIAIOSFODNN7EXAMPLE"
  secret_key = "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"
}

module "network" {
  source = "git::https://github.com/acme/terraform-network.git"
}

resource "aws_s3_bucket" "reports" {
  bucket = "acme-reports-prod"
  acl    = "public-read"
}

resource "aws_db_instance" "main" {
  identifier          = "acme-main"
  engine              = "postgres"
  instance_class      = "db.t3.medium"
  username            = "acme_admin"
  password            = "Acme2024!prod"
  publicly_accessible = true
  storage_encrypted   = false
  skip_final_snapshot = true
}

resource "aws_security_group" "api" {
  name = "acme-api"
  ingress {
    from_port   = 0
    to_port     = 65535
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_iam_policy" "deploy" {
  name = "acme-deploy"
  policy = jsonencode({
    Version   = "2012-10-17"
    Statement = [{ Effect = "Allow", Action = "*", Resource = "*" }]
  })
}
