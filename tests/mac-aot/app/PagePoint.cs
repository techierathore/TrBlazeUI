namespace MacAot;

/// <summary>
/// A value type returned from the page, for the "js-point" scenario.
/// </summary>
/// <param name="X">The first number.</param>
/// <param name="Y">The second number.</param>
public readonly record struct PagePoint(double X, double Y);
