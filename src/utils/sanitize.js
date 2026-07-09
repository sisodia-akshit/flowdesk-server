const sanitizeUser = (user) => {
    return {
        id: user.id,
        organizationId: user.organizationId,
        roleId: user.roleId,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        createdAt: user.createdAt,
    }
}
const sanitizeOrganization = (data) => {
    return {
        id: data.id,
        name: data.name,
        slug: data.slug,
        logo: data.logo,
        createdAt: data.createdAt,
    }
}

module.exports = {
    sanitizeUser,
    sanitizeOrganization
}