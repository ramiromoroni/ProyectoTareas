using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TareasMVC.Migrations
{
    /// <inheritdoc />
    public partial class AdminRol : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
            IF NOT EXISTS (SELECT Id FROM AspNetRoles WHERE Id='bfe2de45-7036-4d14-80e4-0e991ebf2016')
            BEGIN
                INSERT AspNetRoles (Id,[Name],[NormalizedName])
                VALUES('bfe2de45-7036-4d14-80e4-0e991ebf2016','admin','ADMIN')
            END");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"DELETE AspNetRoles WHERE Id='bfe2de45-7036-4d14-80e4-0e991ebf2016'");
        }
    }
}
